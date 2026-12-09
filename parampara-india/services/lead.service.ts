import { leadRepository } from "@/repositories/lead.repository";
import { Prisma, LeadStatus, LeadSource } from "@prisma/client";

export const leadService = {
  async list(params: {
    page?: number;
    limit?: number;
    search?: string;
    userId?: string;
    status?: LeadStatus;
    category?: "ALL" | "DEALER" | "COMMERCIAL" | "DOMESTIC";
  }) {
    return leadRepository.findMany(params);
  },

  async getById(id: string) {
    const lead = await leadRepository.findById(id);
    if (!lead) throw new Error("Lead not found");
    return lead;
  },

  async create(data: {
    title: string;
    description?: string;
    value?: number;
    status?: LeadStatus;
    source?: LeadSource;
    assignedTo?: string;
    contactId?: string;
    customerType?: string;
    businessName?: string;
    city?: string;
    interestedProduct?: string;
    productCategory?: string;
    followUpNotes?: string;
    finalProduct?: string;
    quantity?: number;
    actualSellingPrice?: number;
    salesChannel?: string;
    userId: string;
  }) {
    const status = data.status || "NEW";
    const closedAt = status === "WON" || status === "LOST" ? new Date() : undefined;

    return leadRepository.create({
      title: data.title,
      description: data.description,
      value: data.value,
      status,
      source: data.source || "WEBSITE",
      assignedTo: data.assignedTo,
      customerType: data.customerType,
      businessName: data.businessName,
      city: data.city,
      interestedProduct: data.interestedProduct,
      productCategory: data.productCategory,
      followUpNotes: data.followUpNotes,
      finalProduct: data.finalProduct,
      quantity: data.quantity,
      actualSellingPrice: data.actualSellingPrice,
      salesChannel: data.salesChannel,
      closedAt,
      user: { connect: { id: data.userId } },
      ...(data.contactId && {
        contact: { connect: { id: data.contactId } },
      }),
    });
  },

  async update(id: string, data: Prisma.LeadUpdateInput) {
    await this.getById(id);
    const updates: Prisma.LeadUpdateInput = { ...data };
    if (
      (data.status === "WON" || data.status === "LOST") &&
      data.closedAt === undefined
    ) {
      updates.closedAt = new Date();
    }
    return leadRepository.update(id, updates);
  },

  async updateStatus(id: string, status: LeadStatus) {
    await this.getById(id);
    const updates: Prisma.LeadUpdateInput = { status };
    if (status === "WON" || status === "LOST") {
      updates.closedAt = new Date();
    }
    return leadRepository.update(id, updates);
  },

  async delete(id: string) {
    await this.getById(id);
    return leadRepository.delete(id);
  },

  async getStatusCounts(userId: string) {
    return leadRepository.getStatusCounts(userId);
  },
};
