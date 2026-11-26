import { Html, Head, Preview, Body, Container, Heading, Text, Link } from "@react-email/components";
export function ResetPasswordEmail({ url }: { url: string }) {
  return <Html lang="id"><Head /><Preview>Atur ulang kata sandi PPDB KB Puspa Ligar</Preview>
    <Body><Container><Heading>Atur ulang kata sandi</Heading>
      <Text>Kami menerima permintaan pengaturan ulang kata sandi akun PPDB KB Puspa Ligar.</Text>
      <Link href={url}>Buat kata sandi baru</Link>
      <Text>Tautan berlaku selama 60 menit dan hanya dapat digunakan satu kali. Abaikan email ini jika Anda tidak mengajukannya.</Text>
    </Container></Body></Html>;
}
