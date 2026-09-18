import { supabase } from '@/lib/supabase/client'
import type { DbFaq, DbPageSectionJoined, DbTestimonial } from '@/lib/supabase/types'
import type { ContactRequest, FaqItem, PageSection, Testimonial } from '@/lib/types'

function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

function mapTestimonial(row: DbTestimonial): Testimonial {
  return {
    id: row.id,
    author: row.author,
    role: row.role ?? '',
    quote: row.quote,
    rating: row.rating,
  }
}

function mapFaq(row: DbFaq): FaqItem {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    category: row.category ?? '',
  }
}

function bodyToString(body: unknown): string {
  if (typeof body === 'string') return body
  if (body == null) return ''
  return JSON.stringify(body)
}

function mapSection(row: DbPageSectionJoined): PageSection {
  return {
    id: row.id,
    pageKey: first(row.pages)?.slug ?? '',
    title: row.title ?? '',
    body: bodyToString(row.body),
    sortOrder: row.sort_order,
  }
}

export async function listTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapTestimonial)
}

export async function listFaqs(): Promise<FaqItem[]> {
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapFaq)
}

export async function updateFaq(input: FaqItem): Promise<FaqItem[]> {
  const { error } = await supabase
    .from('faqs')
    .update({
      question: input.question,
      answer: input.answer,
      category: input.category || null,
    })
    .eq('id', input.id)
  if (error) throw new Error(error.message)
  return listFaqs()
}

export async function listPageSections(pageKey: string): Promise<PageSection[]> {
  const { data, error } = await supabase
    .from('page_sections')
    .select('*, pages (id, slug, title)')
    .eq('pages.slug', pageKey)
    .eq('active', true)
    .order('sort_order', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapSection)
}

export async function listAllPageSections(): Promise<PageSection[]> {
  const { data, error } = await supabase
    .from('page_sections')
    .select('*, pages (id, slug, title)')
    .order('sort_order', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapSection)
}

export async function updatePageSection(input: PageSection): Promise<PageSection[]> {
  const { error } = await supabase
    .from('page_sections')
    .update({
      title: input.title || null,
      body: input.body,
      sort_order: input.sortOrder,
    })
    .eq('id', input.id)
  if (error) throw new Error(error.message)
  return listAllPageSections()
}

export interface ContactRequestInput {
  name: string
  email: string
  subject: string
  message: string
}

export async function submitContactRequest(
  input: ContactRequestInput,
): Promise<ContactRequest> {
  const { data, error } = await supabase
    .from('contact_requests')
    .insert({
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    subject: data.subject ?? '',
    message: data.message,
    status: 'new',
    createdAt: data.created_at,
  }
}