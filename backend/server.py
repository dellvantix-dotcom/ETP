from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="EtherPulse API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ===================== MODELS =====================

class WalletConnect(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    address: str
    chain_id: int
    wallet_provider: str
    connected_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class WalletConnectCreate(BaseModel):
    address: str
    chain_id: int
    wallet_provider: str

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    wallet_address: str
    transaction_type: str  # buy, sell, stake, unstake, claim_reward
    amount: str
    token_symbol: str
    tx_hash: Optional[str] = None
    status: str = "pending"  # pending, confirmed, failed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TransactionCreate(BaseModel):
    wallet_address: str
    transaction_type: str
    amount: str
    token_symbol: str
    tx_hash: Optional[str] = None

class StakingRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    wallet_address: str
    staked_amount: str
    rewards_earned: str = "0"
    staked_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_claim_at: Optional[datetime] = None
    is_active: bool = True

class StakeCreate(BaseModel):
    wallet_address: str
    staked_amount: str

class RewardClaim(BaseModel):
    wallet_address: str
    amount: str

class BalanceCache(BaseModel):
    model_config = ConfigDict(extra="ignore")
    wallet_address: str
    etp_balance: str
    bnb_balance: str
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BalanceUpdate(BaseModel):
    wallet_address: str
    etp_balance: str
    bnb_balance: str

# ===================== ENDPOINTS =====================

@api_router.get("/")
async def root():
    return {"message": "EtherPulse API v1.0", "status": "running"}

# ----- Wallet Endpoints -----

@api_router.post("/wallet/connect", response_model=WalletConnect)
async def connect_wallet(input: WalletConnectCreate):
    """Connect a wallet and store in database"""
    try:
        wallet_data = WalletConnect(
            address=input.address.lower(),
            chain_id=input.chain_id,
            wallet_provider=input.wallet_provider
        )
        
        doc = wallet_data.model_dump()
        doc['connected_at'] = doc['connected_at'].isoformat()
        
        # Upsert - update if exists, insert if not
        await db.wallets.update_one(
            {"address": input.address.lower()},
            {"$set": doc},
            upsert=True
        )
        
        logger.info(f"Wallet connected: {input.address}")
        return wallet_data
    except Exception as e:
        logger.error(f"Wallet connection error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/wallet/{address}/verify")
async def verify_wallet(address: str):
    """Verify if wallet is connected"""
    try:
        wallet = await db.wallets.find_one(
            {"address": address.lower()},
            {"_id": 0}
        )
        
        if not wallet:
            return {"connected": False, "address": address}
        
        return {
            "connected": True,
            "address": wallet["address"],
            "chain_id": wallet.get("chain_id"),
            "provider": wallet.get("wallet_provider"),
            "is_active": wallet.get("is_active", False)
        }
    except Exception as e:
        logger.error(f"Wallet verification error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/wallet/disconnect")
async def disconnect_wallet(input: WalletConnectCreate):
    """Disconnect wallet"""
    try:
        await db.wallets.update_one(
            {"address": input.address.lower()},
            {"$set": {"is_active": False, "disconnected_at": datetime.now(timezone.utc).isoformat()}}
        )
        return {"success": True, "message": "Wallet disconnected"}
    except Exception as e:
        logger.error(f"Wallet disconnect error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ----- Transaction Endpoints -----

@api_router.post("/transaction", response_model=Transaction)
async def create_transaction(input: TransactionCreate):
    """Record a new transaction"""
    try:
        tx = Transaction(
            wallet_address=input.wallet_address.lower(),
            transaction_type=input.transaction_type,
            amount=input.amount,
            token_symbol=input.token_symbol,
            tx_hash=input.tx_hash
        )
        
        doc = tx.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        await db.transactions.insert_one(doc)
        logger.info(f"Transaction recorded: {tx.id}")
        return tx
    except Exception as e:
        logger.error(f"Transaction error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/transactions/{address}", response_model=List[Transaction])
async def get_transactions(address: str, limit: int = Query(default=50, le=100)):
    """Get transaction history for a wallet"""
    try:
        transactions = await db.transactions.find(
            {"wallet_address": address.lower()},
            {"_id": 0}
        ).sort("created_at", -1).limit(limit).to_list(limit)
        
        for tx in transactions:
            if isinstance(tx.get('created_at'), str):
                tx['created_at'] = datetime.fromisoformat(tx['created_at'])
        
        return transactions
    except Exception as e:
        logger.error(f"Get transactions error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.put("/transaction/{tx_id}/status")
async def update_transaction_status(tx_id: str, status: str, tx_hash: Optional[str] = None):
    """Update transaction status"""
    try:
        update_data = {"status": status}
        if tx_hash:
            update_data["tx_hash"] = tx_hash
            
        result = await db.transactions.update_one(
            {"id": tx_id},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Transaction not found")
            
        return {"success": True, "status": status}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Update transaction error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ----- Staking Endpoints -----

@api_router.post("/staking/stake", response_model=StakingRecord)
async def stake_tokens(input: StakeCreate):
    """Stake ETP tokens"""
    try:
        # Check if user already has active staking
        existing = await db.staking.find_one(
            {"wallet_address": input.wallet_address.lower(), "is_active": True},
            {"_id": 0}
        )
        
        if existing:
            # Update existing stake
            new_amount = str(float(existing.get("staked_amount", "0")) + float(input.staked_amount))
            await db.staking.update_one(
                {"wallet_address": input.wallet_address.lower(), "is_active": True},
                {"$set": {"staked_amount": new_amount}}
            )
            existing["staked_amount"] = new_amount
            if isinstance(existing.get('staked_at'), str):
                existing['staked_at'] = datetime.fromisoformat(existing['staked_at'])
            if isinstance(existing.get('last_claim_at'), str):
                existing['last_claim_at'] = datetime.fromisoformat(existing['last_claim_at'])
            return StakingRecord(**existing)
        
        # Create new staking record
        staking = StakingRecord(
            wallet_address=input.wallet_address.lower(),
            staked_amount=input.staked_amount
        )
        
        doc = staking.model_dump()
        doc['staked_at'] = doc['staked_at'].isoformat()
        if doc.get('last_claim_at'):
            doc['last_claim_at'] = doc['last_claim_at'].isoformat()
        
        await db.staking.insert_one(doc)
        logger.info(f"Staking created: {staking.id}")
        return staking
    except Exception as e:
        logger.error(f"Staking error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/staking/{address}")
async def get_staking_info(address: str):
    """Get staking information for a wallet"""
    try:
        staking = await db.staking.find_one(
            {"wallet_address": address.lower(), "is_active": True},
            {"_id": 0}
        )
        
        if not staking:
            return {
                "wallet_address": address.lower(),
                "staked_amount": "0",
                "rewards_earned": "0",
                "is_active": False
            }
        
        # Calculate rewards (simplified - 12% APY)
        if staking.get('staked_at'):
            staked_at = datetime.fromisoformat(staking['staked_at']) if isinstance(staking['staked_at'], str) else staking['staked_at']
            days_staked = (datetime.now(timezone.utc) - staked_at.replace(tzinfo=timezone.utc)).days
            staked_amount = float(staking.get('staked_amount', 0))
            daily_rate = 0.12 / 365  # 12% APY
            rewards = staked_amount * daily_rate * max(days_staked, 1)
            staking['rewards_earned'] = str(round(rewards, 6))
        
        return staking
    except Exception as e:
        logger.error(f"Get staking error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/staking/unstake")
async def unstake_tokens(input: StakeCreate):
    """Unstake ETP tokens"""
    try:
        staking = await db.staking.find_one(
            {"wallet_address": input.wallet_address.lower(), "is_active": True},
            {"_id": 0}
        )
        
        if not staking:
            raise HTTPException(status_code=404, detail="No active staking found")
        
        current_amount = float(staking.get("staked_amount", "0"))
        unstake_amount = float(input.staked_amount)
        
        if unstake_amount > current_amount:
            raise HTTPException(status_code=400, detail="Insufficient staked amount")
        
        new_amount = current_amount - unstake_amount
        
        if new_amount <= 0:
            await db.staking.update_one(
                {"wallet_address": input.wallet_address.lower(), "is_active": True},
                {"$set": {"staked_amount": "0", "is_active": False}}
            )
        else:
            await db.staking.update_one(
                {"wallet_address": input.wallet_address.lower(), "is_active": True},
                {"$set": {"staked_amount": str(new_amount)}}
            )
        
        return {"success": True, "unstaked_amount": input.staked_amount, "remaining": str(new_amount)}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unstake error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/staking/claim-rewards")
async def claim_rewards(input: RewardClaim):
    """Claim staking rewards"""
    try:
        staking = await db.staking.find_one(
            {"wallet_address": input.wallet_address.lower(), "is_active": True},
            {"_id": 0}
        )
        
        if not staking:
            raise HTTPException(status_code=404, detail="No active staking found")
        
        # Update last claim time and reset rewards
        await db.staking.update_one(
            {"wallet_address": input.wallet_address.lower(), "is_active": True},
            {"$set": {
                "last_claim_at": datetime.now(timezone.utc).isoformat(),
                "rewards_earned": "0"
            }}
        )
        
        # Record the claim as a transaction
        tx = Transaction(
            wallet_address=input.wallet_address.lower(),
            transaction_type="claim_reward",
            amount=input.amount,
            token_symbol="ETP",
            status="confirmed"
        )
        
        doc = tx.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.transactions.insert_one(doc)
        
        return {"success": True, "claimed_amount": input.amount}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Claim rewards error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ----- Balance Cache Endpoints -----

@api_router.post("/balance/update")
async def update_balance_cache(input: BalanceUpdate):
    """Update cached balance"""
    try:
        doc = {
            "wallet_address": input.wallet_address.lower(),
            "etp_balance": input.etp_balance,
            "bnb_balance": input.bnb_balance,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.balances.update_one(
            {"wallet_address": input.wallet_address.lower()},
            {"$set": doc},
            upsert=True
        )
        
        return {"success": True}
    except Exception as e:
        logger.error(f"Balance update error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/balance/{address}")
async def get_cached_balance(address: str):
    """Get cached balance"""
    try:
        balance = await db.balances.find_one(
            {"wallet_address": address.lower()},
            {"_id": 0}
        )
        
        if not balance:
            return {
                "wallet_address": address.lower(),
                "etp_balance": "0",
                "bnb_balance": "0"
            }
        
        return balance
    except Exception as e:
        logger.error(f"Get balance error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ----- Stats Endpoint -----

@api_router.get("/stats")
async def get_platform_stats():
    """Get platform statistics"""
    try:
        total_wallets = await db.wallets.count_documents({"is_active": True})
        total_transactions = await db.transactions.count_documents({})
        total_staked = await db.staking.aggregate([
            {"$match": {"is_active": True}},
            {"$group": {"_id": None, "total": {"$sum": {"$toDouble": "$staked_amount"}}}}
        ]).to_list(1)
        
        staked_value = total_staked[0]["total"] if total_staked else 0
        
        return {
            "total_wallets": total_wallets,
            "total_transactions": total_transactions,
            "total_staked_etp": str(round(staked_value, 2)),
            "apy": "12%"
        }
    except Exception as e:
        logger.error(f"Stats error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
