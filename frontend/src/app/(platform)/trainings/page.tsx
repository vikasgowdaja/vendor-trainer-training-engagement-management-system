"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createTrainingSchema, type CreateTrainingFormInput } from "@/lib/schemas/training";
import { trainingsApi } from "@/lib/api";

export default function TrainingsPage() {
  const [rows, setRows] = useState<Array<{ id: string; title: string; status: string; collegeOrCompany: string }>>([]);
  const form = useForm<CreateTrainingFormInput>({
    resolver: zodResolver(createTrainingSchema),
    defaultValues: { pricingType: "PER_DAY", status: "PLANNED" },
  });

  useEffect(() => {
    trainingsApi.list().then(setRows).catch(() => undefined);
  }, []);

  const onSubmit = async (values: CreateTrainingFormInput) => {
    await trainingsApi.create(values);
    const data = await trainingsApi.list();
    setRows(data);
    form.reset();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1 space-y-3">
        <h3 className="text-lg font-semibold">Create Training Engagement</h3>
        <form className="space-y-2" onSubmit={form.handleSubmit(onSubmit)}>
          <Input placeholder="Title" {...form.register("title")} />
          <Input placeholder="Vendor ID" {...form.register("vendorId")} />
          <Input placeholder="Trainer ID" {...form.register("trainerId")} />
          <Input placeholder="College/Corporate Name" {...form.register("collegeOrCompany")} />
          <Input placeholder="Start Date (YYYY-MM-DD)" {...form.register("startDate")} />
          <Input placeholder="End Date (YYYY-MM-DD)" {...form.register("endDate")} />
          <Input placeholder="Price Per Day" type="number" {...form.register("pricePerDay")} />
          <Button type="submit" className="w-full">Save Training</Button>
        </form>
      </Card>

      <Card className="lg:col-span-2">
        <h3 className="mb-3 text-lg font-semibold">Training Engagements</h3>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="py-2">Title</th>
                <th className="py-2">Status</th>
                <th className="py-2">College/Company</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-gray-100">
                  <td className="py-2">{row.title}</td>
                  <td className="py-2">{row.status}</td>
                  <td className="py-2">{row.collegeOrCompany}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}