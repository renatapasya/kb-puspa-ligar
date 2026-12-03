import { Html, Head, Preview, Body, Container, Heading, Text, Link } from "@react-email/components";

export function RegistrationStatusEmail({ number, update, url }: {
  number: string;
  update: string;
  url: string;
}) {
  return <Html lang="id"><Head /><Preview>Status pendaftaran {number} diperbarui</Preview>
    <Body><Container><Heading>Perubahan status pendaftaran</Heading>
      <Text>Pendaftaran PPDB KB Puspa Ligar dengan nomor {number} diperbarui:</Text>
      <Text><strong>{update}</strong></Text>
      <Text>Keputusan penerimaan dicatat oleh Admin sesuai keputusan Kepala KB.</Text>
      <Link href={url}>Buka dashboard pendaftaran</Link>
    </Container></Body>
  </Html>;
}
