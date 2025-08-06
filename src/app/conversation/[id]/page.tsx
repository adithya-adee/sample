"use client";

import { generateGeminiContent } from "@/lib/askAI";
import { supabase } from "@/lib/supabase-auth0-client";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { useEffect } from "react";
import { useState } from "react";
import { Container } from "react-bootstrap";

export default function Conversation() {
  const params = useParams();

  const [convoDetails, setConvoDetails] = useState<any>();
  const [messages, setMessages] = useState<any>([]);
  const [askAiMessage, setAskAiMessage] = useState<string>("");
  const [AIResponse, setAIResponse] = useState<string>();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const fetchConvoDetails = async () => {
    try {
      const convo = await supabase
        .from("conversations")
        .select("*")
        .eq("id", params.id);

      setConvoDetails(convo.data?.[0]);
    } catch (e) {
      console.log(e);
    }
  };

  const fetchMessages = async () => {
    try {
      const messages = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", params.id)
        .order("created_at", { ascending: true });

      console.log(messages.data);
      setMessages(messages.data);
    } catch (e) {
      console.error(e);
    }
  };

  useMemo(() => {
    fetchConvoDetails();
  }, [params.id]);

  useEffect(() => {
    fetchMessages();
  }, [params.id]);

  const createNewMessage = async (role: string, content: string) => {
    await supabase.from("messages").insert({
      conversation_id: params.id,
      role,
      content,
    });
    fetchMessages(); // Refresh messages after insert
  };

  const handleAICall = async () => {
    try {
      console.log("createNewMessage");
      await createNewMessage("user", askAiMessage);
      const res = await generateGeminiContent(askAiMessage);
      setAIResponse(res);
      await createNewMessage("assistant", res);
      setAIResponse("");
      setAskAiMessage("");
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <Container>
      <h3>Conversation : {convoDetails?.title}</h3>
      <Container>
        {messages.length > 0 ? (
          messages.map((message: any) => (
            <div>
              {message.role == "user" && <div>{message.content}</div>}
              {message.role == "assistant" && <div>{message.content}</div>}
            </div>
          ))
        ) : (
          <h3>No Messages to Disply</h3>
        )}
      </Container>
      <Container>
        <input
          value={askAiMessage}
          onChange={(e) => setAskAiMessage(e.target.value)}
          placeholder="Ask Anything"
        />
        <button onClick={() => handleAICall()}>Arrow</button>
      </Container>
    </Container>
  );
}
