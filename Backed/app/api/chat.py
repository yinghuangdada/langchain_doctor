import traceback
from datetime import datetime
from http.client import HTTPException

from fastapi import APIRouter, Depends
from langchain_core.messages import HumanMessage
from pydantic import BaseModel
from sqlalchemy.orm import Session
from fastapi.responses import JSONResponse

from app.agent.multi_agent import create_medical_agent_system
from app.api.auth import get_current_user
from app.database.postgresql import get_postgres_db
from app.models.conversation import Conversation
from app.models.user import User

router = APIRouter()

class ChatRequest(BaseModel):
    user_id: str
    message: str
    thread_id: str


@router.post("/send")
async def send_message(
        request:ChatRequest,
        current_user:User=Depends(get_current_user),
        db:Session=Depends(get_postgres_db)
):
    try:
        conversation = db.query(Conversation).filter(Conversation.id == request.thread_id).first()

        if conversation:
            conversation.last_message = request.message[:50]+('...' if len(request.message) > 50 else '')
            conversation.last_active = datetime.now()

            db.commit()

        # 创建 智能体系统
        graph = create_medical_agent_system()

        print("===chat1===",[HumanMessage(content=request.message)])

        initial_state = {
            "messages":[HumanMessage(content=request.message)],
            "user_id":request.user_id,
            "thread_id":request.thread_id,
            "medical_documents":[],
            "next":None
        }

        config = {
            "configurable":{
                "user_id":request.user_id,
                "thread_id":request.thread_id,
            }
        }

        print("===chat2===")

        # 初始化 助手 回复内容
        assistant_content = ""
        try:
            result = graph.invoke(initial_state, config=config)
            if result.get("messages"):
                last_message = result.get("messages")[-1]
                assistant_content = last_message.content
        except Exception as e:
            print(f"智能体执行错误：{e}")
            print(traceback.format_exc())
            raise HTTPException(status_code=500,detail="智能体执行错误")

        print("===chat3===",assistant_content)
        return JSONResponse(
            content={
                "success": True,
                "message":assistant_content
            },
            status_code=200
        )

    except Exception as e:
        print(f"发送消息失败：{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="发送消息失败")