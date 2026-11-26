import { Html, Head, Body, Container, Heading, Text } from "@react-email/components";
export function RegistrationEmail({ number, status }: { number: string; status: string }) {
  return <Html lang="id"><Head /><Body><Container><Heading>PPDB KB Puspa Ligar</Heading>
    <Text>Pendaftaran dengan nomor {number} berhasil dicatat.</Text><Text>Status: {status}.</Text>
    <Text>Masuk ke akun PPDB Anda untuk melihat status dan mengunduh bukti pendaftaran. Bukti pendaftaran bukan keputusan penerimaan.</Text>
  </Container></Body></Html>;
}
