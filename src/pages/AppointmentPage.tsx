import React from "react";
import SalonBooking from "@/components/SalonBooking";
import { useAtelier } from "@/context/AtelierContext";

export default function AppointmentPage() {
  const { fittingItems } = useAtelier();
  return (
    <main>
      <SalonBooking fittingItems={fittingItems} />
    </main>
  );
}
