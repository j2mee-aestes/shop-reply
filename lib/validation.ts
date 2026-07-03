import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const loginSchema = signupSchema;

export const shopSchema = z.object({
  shop: z.object({
    name: z.string().min(1),
    business_type: z.string().default("nail"),
    address_note: z.string().max(500).default(""),
    hours_note: z.string().max(500).default(""),
    closed_days_note: z.string().max(500).default(""),
    parking_note: z.string().max(500).default(""),
    default_tone: z.string().default("friendly"),
    shop_image_url: z.string().default(""),
    brand_logo_url: z.string().default(""),
    kakao_pay_url: z.string().default(""),
    naver_pay_url: z.string().default(""),
    toss_pay_url: z.string().default(""),
    bank_account: z.string().default("")
  }),
  services: z
    .array(
      z.object({
        name: z.string().min(1),
        price_text: z.string().min(1),
        duration_text: z.string().default(""),
        description: z.string().default("")
      })
    )
    .max(20),
  booking_rule: z.object({
    deposit_policy: z.string().default(""),
    cancellation_policy: z.string().default(""),
    change_policy: z.string().default(""),
    no_show_policy: z.string().default(""),
    same_day_policy: z.string().default(""),
    late_policy: z.string().default(""),
    custom_rules: z.array(z.string()).default([])
  }),
  schedule_slots: z
    .array(
      z.object({
        date: z.string().min(1),
        time: z.string().min(1),
        status: z.enum(["available", "booked", "closed"]).default("available"),
        note: z.string().default("")
      })
    )
    .max(80)
});

export const generateSchema = z.object({
  customer_message: z.string().min(2).max(1200),
  tone: z.string().default("friendly"),
  extra_note: z.string().max(500).default("")
});

export const waitlistSchema = z.object({
  email: z.string().email(),
  business_type: z.string().default("nail"),
  message: z.string().max(1000).default("")
});

export const bookingRequestSchema = z.object({
  shop_id: z.string().min(1),
  schedule_slot_id: z.string().min(1),
  customer_name: z.string().min(1).max(80),
  customer_contact: z.string().min(1).max(120),
  requested_plan: z.string().default(""),
  deposit_method: z.string().default("")
});
