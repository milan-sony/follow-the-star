import type { Metadata } from "next";
import Compat from "@/src/compat/Compat";

export const metadata: Metadata = {
  title: "Follow the Star – Please open on a laptop or desktop",
};

export default function CompatPage() {
  return <Compat />;
}
