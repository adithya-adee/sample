"use client";

import { supabase } from "@/lib/supabase-auth0-client";
import { useState } from "react";
import { Form, Button, Container, Row, Col } from "react-bootstrap";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("users")
        .upsert({ name, email })
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        // Set userId in localStorage
        localStorage.setItem("userId", data[0].user_id);
        window.location.reload(); // Refresh page to update UI
      }
    } catch (e) {
      console.error(e);
      setError("Sign up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <Row className="justify-content-center">
        <Col xs={12}>
          <h4 className="mb-3">Create Account</h4>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Control
                type="text"
                value={name}
                placeholder="Your name"
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Control
                type="email"
                value={email}
                placeholder="Your email"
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
              {loading ? "Creating Account..." : "Sign Up"}
            </Button>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}
