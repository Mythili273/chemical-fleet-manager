import { useEffect, useState, type FormEvent } from "react";
import { UserRound } from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Lorry } from "@/lib/transport";

export function DriverFormDialog({ lorry, open, onOpenChange }: { lorry: Lorry | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { updateDriver } = useTransport();
  const [form, setForm] = useState({ name: "", phone: "", license: "" });

  useEffect(() => {
    if (lorry && open) setForm(lorry.driver);
  }, [lorry, open]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lorry) return;
    updateDriver(lorry.id, { name: form.name.trim(), phone: form.phone.trim(), license: form.license.trim() });
    toast.success("Driver details updated", { description: `${lorry.registration} now shows the latest driver information.` });
    onOpenChange(false);
  }

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="rounded-2xl">
    <DialogHeader><div className="mb-2 grid size-10 place-items-center rounded-xl bg-secondary text-primary"><UserRound className="size-5" /></div><DialogTitle className="font-display">Edit driver details</DialogTitle><DialogDescription>{lorry?.registration} • {lorry?.model}</DialogDescription></DialogHeader>
    <form onSubmit={submit} className="space-y-4 pt-2">
      <div><label htmlFor="driver-name" className="form-label">Driver name</label><Input id="driver-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
      <div><label htmlFor="driver-phone" className="form-label">Phone number</label><Input id="driver-phone" required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
      <div><label htmlFor="driver-license" className="form-label">Driving licence number</label><Input id="driver-license" required value={form.license} onChange={(event) => setForm({ ...form, license: event.target.value })} /></div>
      <div className="flex justify-end gap-3 pt-2"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit">Save driver</Button></div>
    </form>
  </DialogContent></Dialog>;
}
