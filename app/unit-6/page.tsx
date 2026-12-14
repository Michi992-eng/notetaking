import type { Metadata } from "next";
import UnitPage from "../components/UnitPage";
import { unit6 } from "../data/unit6";

export const metadata: Metadata = { title: "Unit 6: Time and work" };

export default function Page() {
  return <UnitPage unit={unit6} />;
}
