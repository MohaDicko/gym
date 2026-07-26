import * as React from 'react';
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Button,
  Section,
} from '@react-email/components';

interface WelcomeEmailProps {
  name: string;
  loginUrl: string;
}

export const WelcomeEmail = ({ name, loginUrl }: WelcomeEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Bienvenue sur Gyme SAAS, {name} !</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Bienvenue, {name} ! 🎉</Heading>
          
          <Text style={text}>
            Nous sommes ravis de vous compter parmi nous sur Gyme SAAS. 
            Votre compte a été configuré avec succès et vous êtes maintenant prêt(e) à commencer.
          </Text>

          <Section style={btnContainer}>
            <Button style={button} href={loginUrl}>
              Accéder à mon espace
            </Button>
          </Section>

          <Text style={text}>
            Si vous avez des questions, n'hésitez pas à répondre directement à cet email.
          </Text>
          
          <Text style={footer}>
            L'équipe Gyme SAAS<br />
            Logiciel de gestion premium pour les professionnels du fitness
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

// Styles B2B Corporate
const main = {
  backgroundColor: '#f9fafb',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '40px 20px',
  maxWidth: '600px',
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  border: '1px solid #e5e7eb',
  marginTop: '40px',
  marginBottom: '40px',
};

const h1 = {
  color: '#111827',
  fontSize: '24px',
  fontWeight: '600',
  lineHeight: '40px',
  margin: '0 0 20px',
};

const text = {
  color: '#4b5563',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '0 0 24px',
};

const btnContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  backgroundColor: '#2563eb',
  borderRadius: '6px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  padding: '12px 24px',
  display: 'inline-block',
};

const footer = {
  color: '#9ca3af',
  fontSize: '14px',
  lineHeight: '22px',
  marginTop: '32px',
  paddingTop: '32px',
  borderTop: '1px solid #e5e7eb',
};

export default WelcomeEmail;
