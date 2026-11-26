import { jakartaDate } from "@/lib/dates";
export function calculateAge(birth: string, reference = jakartaDate()) {
  const [by, bm, bd] = birth.split("-").map(Number);
  const [ry, rm, rd] = reference.split("-").map(Number);
  let years = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) years--;
  let months = rm - bm - (rd < bd ? 1 : 0);
  months = ((months % 12) + 12) % 12;
  const group: "A" | "B" | null = years >= 4 && years < 5 ? "A" : years >= 5 && years < 6 ? "B" : null;
  return { years, months, group };
}
