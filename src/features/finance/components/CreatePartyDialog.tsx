import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Building2, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/FormField";
import type { Party, PartyType } from "@/types/domain";
import { useCreateParty } from "../api";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  phone: z.string().trim().optional(),
  gstin: z.string().trim().optional(),
});

type FormValues = z.infer<typeof schema>;

export function CreatePartyDialog({
  open,
  onOpenChange,
  type,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: PartyType;
  onCreated?: (party: Party) => void;
}) {
  const createParty = useCreateParty();
  const isVendor = type === "vendor";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", gstin: "" },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const party = await createParty.mutateAsync({
        name: data.name,
        type,
        phone: data.phone || undefined,
        gstin: data.gstin || undefined,
      });
      toast.success(`${isVendor ? "Vendor" : "Customer"} added`, {
        description: `${party.name} is now available in your party directory.`,
      });
      reset();
      onOpenChange(false);
      onCreated?.(party);
    } catch (e) {
      toast.error("Couldn't add party", {
        description: e instanceof Error ? e.message : "A party with this name may already exist.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Building2 className="size-4" />
            </span>
            <div>
              <DialogTitle>{isVendor ? "Add New Vendor / Supplier" : "Add New Customer / Client"}</DialogTitle>
              <DialogDescription>
                {isVendor
                  ? "Raw material suppliers, transporters, mill agents or contractors."
                  : "Corrugated box buyers, brand clients or commercial parties."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <FormField
            label={`${isVendor ? "Vendor" : "Customer"} Name`}
            htmlFor="party-name"
            error={errors.name?.message}
            required
          >
            <Input
              id="party-name"
              placeholder={isVendor ? "e.g. Reliance Paper Mills" : "e.g. Sun Pharma / D-Mart"}
              aria-invalid={!!errors.name}
              {...register("name")}
              autoFocus
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Phone" htmlFor="party-phone" error={errors.phone?.message}>
              <Input id="party-phone" placeholder="e.g. 98250 12345" {...register("phone")} />
            </FormField>
            <FormField label="GSTIN" htmlFor="party-gstin" error={errors.gstin?.message}>
              <Input
                id="party-gstin"
                placeholder="24AAAAA0000A1Z5"
                className="uppercase font-mono text-xs"
                {...register("gstin")}
              />
            </FormField>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createParty.isPending}>
              <Plus className="size-3.5" /> Save {isVendor ? "Vendor" : "Customer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
