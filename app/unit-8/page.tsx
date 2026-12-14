import type { Metadata } from "next";
import UnitPage from "../components/UnitPage";
import { unit8 } from "../data/unit8";

export const metadata: Metadata = { title: "Unit 8: Movement and transport" };

export default function Page() {
  return <UnitPage unit={unit8} />;
}
