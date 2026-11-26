import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { RegistrationWizard } from "@/components/registration-wizard";
import { jakartaDate } from "@/lib/dates";
import { Alert } from "@/components/ui";
export const maxDuration = 60;
export default async function Page() {
  const user = await requireUser(["orang_tua"]);
  const { period, unavailable } = await publicData();
  if (unavailable) return <Alert>Informasi periode belum dapat dimuat. Coba muat ulang.</Alert>;
  if (!period) return <Alert>pendaftaran telah ditutup</Alert>;
  return <RegistrationWizard period={period} today={jakartaDate()} phone={user.no_hp} />;
}
