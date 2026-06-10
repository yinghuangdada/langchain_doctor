import traceback
from datetime import datetime

from fastapi import APIRouter, HTTPException,Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.agent.memory import get_short_term_memory
from app.api.auth import get_current_user
from app.database.postgresql import get_postgres_db
from app.models.conversation import Conversation
from app.models.user import User

# 创建路由实例
router = APIRouter()

# 创建会话请求的模型
class ConversationCreate(BaseModel):
    id:str
    title:str

# 创建新会话接口
@router.post("/create")
async def create_conversation(
    conversation: ConversationCreate,
    user_id: int,
    current_user:User=Depends(get_current_user),
    db:Session=Depends(get_postgres_db)
):
    try:
        existing_conversation = db.query(Conversation).filter(Conversation.id==conversation.id).first()
        if existing_conversation:
            raise HTTPException(status_code=400, detail="会话id已存在")

        # 创建新会话 ORM 对象
        new_conversation = Conversation(
            id=conversation.id,
            title=conversation.title,
            user_id=user_id,
            last_message="",
            last_active=datetime.now(),
            created_at=datetime.now(),
        )

        db.add(new_conversation)
        db.commit()

        db.refresh(new_conversation)
        return {
            "message":"会话创建成功",
            "conversation":{
                "id":new_conversation.id,
                "title":new_conversation.title,
                "user_id":new_conversation.user_id,
                "last_message":new_conversation.last_message,
                "last_active":new_conversation.last_active,
                "created_at":new_conversation.created_at,
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"会话创建失败{str(e)}")

# 获取会话列表
@router.get("/list")
async def list_conversations(
        user_id: int,
        current_user:User=Depends(get_current_user),
        db:Session=Depends(get_postgres_db)
):
    try:
        conversations = db.query(Conversation).filter(
            Conversation.user_id==user_id
        ).order_by(Conversation.last_active.desc()).all()

        result = []

        for conversation in conversations:
            result.append({
                "id":conversation.id,
                "title":conversation.title,
                "user_id":conversation.user_id,
                "last_message":conversation.last_message,
                "last_active":conversation.last_active,
                "created_at":conversation.created_at,
            })

        return {
            "conversations":result
        }
    except Exception as e:
        raise HTTPException(status_code=500,detail=f"会话列表获取失败{str(e)}")


@router.delete("/delete")
async def delete_conversation(
        conversation_id: int,
        current_user:User=Depends(get_current_user),
        db:Session=Depends(get_postgres_db)
):
    try:
        conversation = db.query(Conversation).filter(Conversation.id==conversation_id).first()
        if not conversation:
            raise HTTPException(status_code=404,detail="会话不存在")

        # 删除会话 会话列表中删除+短记忆删除
        try:
            checkpointer = get_short_term_memory()
            if checkpointer:
                checkpointer.delete_thread(thread_id=conversation_id)
                print("清理短记忆成功")

        except Exception as e:
            print(f"清理短记忆失败{str(e)}")

        db.delete(conversation)
        db.commit()

        return {
            "message":"会话删除成功"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"会话删除失败: {str(e)}")


# 获取会话详情
@router.get("/detail")
async def get_conversation(
        conversation_id: str,
        current_user:User=Depends(get_current_user),
        db:Session=Depends(get_postgres_db)
):
    try:

        conversation = db.query(Conversation).filter(Conversation.id==conversation_id).first()

        if not conversation:
            raise HTTPException(status_code=404,detail="会话不存在")

        # 消息列表
        message_list = []
        try:
            checkpointer = get_short_term_memory()
            config = {"configurable":{"thread_id":conversation_id}}
            checkpoints = list(checkpointer.list(config))

            if checkpoints:
                latest = checkpoints[0]
                checkpoint_data = latest.checkpoint
                print("打印看看",checkpoint_data)
                channel_values = checkpoint_data.get("channel_values", {})
                messages = channel_values.get("messages", [])

                for masg in messages:
                    if hasattr(masg,"content") and hasattr(masg,"type"):
                        # 过滤
                        if masg.type in ['human','ai']:
                            if masg.content and str(masg.content).strip():
                                role = "user" if masg.type == "human" else "assistant"
                                message_list.append({
                                    "role":role,
                                    "content":masg.content,
                                })

        except Exception as e:
            print(f"读取记忆失败：{str(e)}")
            print(traceback.format_exc())

        return {
            "conversation":{
                "id":conversation.id,
                "title":conversation.title,
                "user_id":conversation.user_id,
                "last_message":conversation.last_message,
                "last_active":conversation.last_active,
                "created_at":conversation.created_at,
            },
            "messages":message_list
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"会话详情：{str(e)}"
        )