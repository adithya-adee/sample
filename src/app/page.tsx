"use client";
import { useEffect, useState } from "react";
import Login from "@/components/Login";
import SignUp from "@/components/SignUp";
import { supabase } from "@/lib/supabase-auth0-client";
import { Container, Button, Tabs, Tab, Modal, Form } from "react-bootstrap";

import "bootstrap/dist/css/bootstrap.min.css";
import { Toast } from "react-bootstrap";
import { useRouter } from "next/navigation";
import { ID } from "yjs";

export default function Home() {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const userIdFromStorage = localStorage.getItem("userId");
    setUserId(userIdFromStorage);
  }, []);

  return userId ? <Conversations userId={userId} /> : <Auth />;
}

export function Conversations({ userId }: any) {
  const router = useRouter();
  const [conversations, setConversations] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [createConversation, setCreateConversation] = useState<boolean>(false);
  const [title, setTitle] = useState<string>();

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    async function fetchConversations() {
      try {
        const { data, error } = await supabase
          .from("conversations")
          .select("*")
          .eq("user_id", userId);

        if (error) throw error;
        setConversations(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchConversations();
  }, [userId]);

  const handleLogout = () => {
    localStorage.removeItem("userId");
    window.location.reload();
  };

  const handleConversationCreation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Insert conversation and check foreign key constraint for user_id
      const { data: userExists } = await supabase
        .from("users")
        .select("id")
        .eq("id", userId)
        .single();

      if (!userExists) throw new Error("Invalid user reference.");
      console.log(userExists.id);

      const { data, error } = await supabase
        .from("conversations")
        .insert([{ user_id: userExists.id, title }])
        .select("id");

      router.push(`/conversation/${data?.[0]?.id}`);

      if (error) {
        setToastMessage("Failed to create conversation.");
        setShowToast(true);
        console.error(error);
      } else {
        setToastMessage("Conversation created successfully!");
        setShowToast(true);
        setCreateConversation(false);
        // Optionally refresh conversations
        setConversations((prev: any) => [...prev, ...(data || [])]);
      }
    } catch (e) {
      setToastMessage("Error occurred.");
      setShowToast(true);
      console.error(e);
    }
  };

  if (createConversation) {
    return (
      <Container>
        <Form onSubmit={handleConversationCreation}>
          <Form.Control
            value={title}
            placeholder="Enter title for your conversation"
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit">Create Conversation</button>
        </Form>
        <Toast
          show={showToast}
          onClose={() => setShowToast(false)}
          delay={3000}
          autohide
          style={{ position: "fixed", top: 20, right: 20, minWidth: 200 }}
        >
          <Toast.Body>{toastMessage}</Toast.Body>
        </Toast>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Your Conversations</h3>
        <Button variant="outline-danger" onClick={handleLogout} size="sm">
          Logout
        </Button>
      </div>

      {loading ? (
        <p>Loading conversations...</p>
      ) : conversations.length > 0 ? (
        <div className="conversation-list">
          {conversations.map((conv: any) => (
            <div key={conv.id} className="p-3 mb-2 border rounded">
              {conv.title || "Untitled Conversation"}
            </div>
          ))}
        </div>
      ) : (
        <p>No conversations found. Start chatting to create one!</p>
      )}
      <button
        className="p-2 border border-black rounded-full"
        onClick={() => setCreateConversation(true)}
      >
        +
      </button>
    </Container>
  );
}

export function Auth() {
  return (
    <Container className="mt-5 pt-3">
      <h2 className="text-center mb-4">Welcome</h2>
      <Tabs defaultActiveKey="login" className="mb-4">
        <Tab eventKey="login" title="Login">
          <Login />
        </Tab>
        <Tab eventKey="signup" title="Sign Up">
          <SignUp />
        </Tab>
      </Tabs>
    </Container>
  );
}
