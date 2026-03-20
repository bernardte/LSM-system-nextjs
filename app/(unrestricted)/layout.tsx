import { ReactNode } from "react";
import Navbar from "./_components/Navbar";

export default function LayoutUnrestricted({
  children
}: {
  children: ReactNode;
}) {
  return (
    <div>
      <Navbar />
      <main className="container mx-auto mb-62 px-4 md:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
