"use client";

import { supabase } from "@/lib/supabase-auth0-client";
import { useState } from "react";
import { Form, Button, Container, Row, Col } from "react-bootstrap";

export default function Login() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const loginUser = await supabase
        .from("users")
        .select("*")
        .eq("email", email);

      console.log(loginUser.data);
      if (loginUser.data && loginUser.data.length > 0) {
        localStorage.setItem("userId", loginUser.data[0].id.toString());
        window.location.reload(); // Refresh page to update UI
      } else {
        setError("User not found. Please sign up first.");
      }
    } catch (e) {
      console.error("Failed to login", e);
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-3">
      <Row className="justify-content-center">
        <Col xs={12}>
          <h4 className="mb-3">Login</h4>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Control
                type="email"
                value={email}
                placeholder="Enter your email"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>
            {error && <div className="text-danger mb-3">{error}</div>}
            <Button
              variant="primary"
              type="submit"
              className="w-100"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}
