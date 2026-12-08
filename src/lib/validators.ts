import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const signupSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(80),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username cannot exceed 30 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    agreeTerms: z.boolean().refine((v) => v, 'You must agree to the Terms and Privacy Policy'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const onboardingProfileSchema = z.object({
  full_name: z.string().min(2, 'Full name is required').max(80),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, and underscores only'),
  city: z.string().min(2, 'City is required').max(60),
  state: z.string().min(2, 'State is required').max(60),
  country: z.string().min(2).max(60),
});

export const onboardingIntroSchema = z.object({
  conversation_topics: z
    .string()
    .min(10, 'Tell others what you can talk about for hours (at least 10 characters)')
    .max(400),
  bio: z.string().max(500).optional().default(''),
});

export const editProfileSchema = z.object({
  full_name: z.string().min(2, 'Full name is required').max(80),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, and underscores only'),
  city: z.string().max(60),
  state: z.string().max(60),
  country: z.string().max(60),
  conversation_topics: z.string().max(400),
  bio: z.string().max(500),
});

export const discussionSchema = z.object({
  community_id: z.string().uuid('Select a community'),
  channel: z.string().min(1),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  content: z.string().min(10, 'Share a bit more detail (at least 10 characters)').max(10000),
  tags: z.array(z.string()).max(5).default([]),
});

export const commentSchema = z.object({
  content: z.string().min(1, 'Reply cannot be empty').max(4000),
});

export const reportSchema = z.object({
  category: z.enum([
    'harassment',
    'hate_speech',
    'spam',
    'misinformation',
    'inappropriate_content',
    'threats',
    'other',
  ]),
  reason: z.string().min(5, 'Please provide brief context').max(1000),
});

export const communityAdminSchema = z.object({
  name: z.string().min(3, 'Name is required').max(80),
  slug: z
    .string()
    .min(3)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  category: z.string().min(2),
  description: z.string().min(10).max(600),
  languages: z.string().min(2),
  channelsText: z.string().min(2),
  rulesText: z.string().optional().default(''),
  is_private: z.boolean().default(false),
});
