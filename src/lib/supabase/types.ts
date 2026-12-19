
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "appointment_types": {
                  Row: {
                    "allows_presential": boolean,"allows_teleconsult": boolean,"bookable_online": boolean,"buffer_minutes": number,"color": string | null,"created_at": string,"description": string | null,"duration_minutes": number,"id": string,"is_active": boolean,"name": string,"slug": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "allows_presential"?: boolean,"allows_teleconsult"?: boolean,"bookable_online"?: boolean,"buffer_minutes"?: number,"color"?: string | null,"created_at"?: string,"description"?: string | null,"duration_minutes": number,"id"?: string,"is_active"?: boolean,"name": string,"slug": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "allows_presential"?: boolean,"allows_teleconsult"?: boolean,"bookable_online"?: boolean,"buffer_minutes"?: number,"color"?: string | null,"created_at"?: string,"description"?: string | null,"duration_minutes"?: number,"id"?: string,"is_active"?: boolean,"name"?: string,"slug"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"appointments": {
                  Row: {
                    "created_at": string,"created_by": string | null,"ends_at": string,"google_event_id": string | null,"id": string,"interest_model_id": string | null,"modality": Database["public"]['Enums']["appointment_modality"],"patient_id": string,"reminder_sent_at": string | null,"source": string | null,"starts_at": string,"status": Database["public"]['Enums']["appointment_status"],"type_id": string,"updated_at": string,"utm": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"ends_at": string,"google_event_id"?: string | null,"id"?: string,"interest_model_id"?: string | null,"modality"?: Database["public"]['Enums']["appointment_modality"],"patient_id": string,"reminder_sent_at"?: string | null,"source"?: string | null,"starts_at": string,"status"?: Database["public"]['Enums']["appointment_status"],"type_id": string,"updated_at"?: string,"utm"?: NonNullable<Json>
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"ends_at"?: string,"google_event_id"?: string | null,"id"?: string,"interest_model_id"?: string | null,"modality"?: Database["public"]['Enums']["appointment_modality"],"patient_id"?: string,"reminder_sent_at"?: string | null,"source"?: string | null,"starts_at"?: string,"status"?: Database["public"]['Enums']["appointment_status"],"type_id"?: string,"updated_at"?: string,"utm"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "appointments_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "appointments_interest_model_id_fkey"
      columns: ["interest_model_id"]
isOneToOne: false
      referencedRelation: "hearing_aid_models"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "appointments_patient_id_fkey"
      columns: ["patient_id"]
isOneToOne: false
      referencedRelation: "patients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "appointments_type_id_fkey"
      columns: ["type_id"]
isOneToOne: false
      referencedRelation: "appointment_types"
      referencedColumns: ["id"]
    }
                  ]
                },"apps_accessories": {
                  Row: {
                    "created_at": string,"description": string,"id": string,"image_alt": string | null,"image_path": string | null,"is_active": boolean,"kind": string,"name": string,"slug": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description": string,"id"?: string,"image_alt"?: string | null,"image_path"?: string | null,"is_active"?: boolean,"kind": string,"name": string,"slug": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"id"?: string,"image_alt"?: string | null,"image_path"?: string | null,"is_active"?: boolean,"kind"?: string,"name"?: string,"slug"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"audit_log": {
                  Row: {
                    "action": string,"actor_id": string | null,"created_at": string,"diff": NonNullable<Json>,"entity": string,"entity_id": string,"id": number,"ip": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"created_at"?: string,"diff": NonNullable<Json>,"entity": string,"entity_id": string,"id"?: never,"ip"?: unknown
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"created_at"?: string,"diff"?: NonNullable<Json>,"entity"?: string,"entity_id"?: string,"id"?: never,"ip"?: unknown
                  }
                  Relationships: [
                    
                  ]
                },"availability_rules": {
                  Row: {
                    "created_at": string,"end_time": string,"id": string,"start_time": string,"updated_at": string,"valid_from": string | null,"valid_to": string | null,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"end_time": string,"id"?: string,"start_time": string,"updated_at"?: string,"valid_from"?: string | null,"valid_to"?: string | null,"weekday": number
                  }
                  Update: {
                    "created_at"?: string,"end_time"?: string,"id"?: string,"start_time"?: string,"updated_at"?: string,"valid_from"?: string | null,"valid_to"?: string | null,"weekday"?: number
                  }
                  Relationships: [
                    
                  ]
                },"blocks": {
                  Row: {
                    "created_at": string,"created_by": string | null,"ends_at": string,"id": string,"reason": string | null,"starts_at": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"ends_at": string,"id"?: string,"reason"?: string | null,"starts_at": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"ends_at"?: string,"id"?: string,"reason"?: string | null,"starts_at"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blocks_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"booking_tokens": {
                  Row: {
                    "appointment_id": string,"created_at": string,"expires_at": string,"id": string,"purpose": string,"token_hash": string,"used_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "appointment_id": string,"created_at"?: string,"expires_at": string,"id"?: string,"purpose": string,"token_hash": string,"used_at"?: string | null
                  }
                  Update: {
                    "appointment_id"?: string,"created_at"?: string,"expires_at"?: string,"id"?: string,"purpose"?: string,"token_hash"?: string,"used_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "booking_tokens_appointment_id_fkey"
      columns: ["appointment_id"]
isOneToOne: false
      referencedRelation: "appointments"
      referencedColumns: ["id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "created_at": string,"description": string | null,"id": string,"name": string,"slug": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"name": string,"slug": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"name"?: string,"slug"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"external_busy": {
                  Row: {
                    "created_at": string,"ends_at": string,"external_id": string,"id": string,"source": string,"starts_at": string,"synced_at": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"ends_at": string,"external_id": string,"id"?: string,"source": string,"starts_at": string,"synced_at"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"ends_at"?: string,"external_id"?: string,"id"?: string,"source"?: string,"starts_at"?: string,"synced_at"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"hearing_aid_media": {
                  Row: {
                    "alt": string,"created_at": string,"id": string,"model_id": string,"sort_order": number,"source": string,"storage_path": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt": string,"created_at"?: string,"id"?: string,"model_id": string,"sort_order"?: number,"source"?: string,"storage_path": string,"updated_at"?: string
                  }
                  Update: {
                    "alt"?: string,"created_at"?: string,"id"?: string,"model_id"?: string,"sort_order"?: number,"source"?: string,"storage_path"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "hearing_aid_media_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "hearing_aid_models"
      referencedColumns: ["id"]
    }
                  ]
                },"hearing_aid_models": {
                  Row: {
                    "colors": (string)[],"connectivity": (string)[],"created_at": string,"description": string | null,"features": (string)[],"hearing_loss_degrees": (string)[],"id": string,"indicated_for": string | null,"is_active": boolean,"is_discreet": boolean,"is_featured": boolean,"label": string | null,"name": string,"rechargeable": boolean,"seo_description": string | null,"seo_title": string | null,"slug": string,"sort_order": number,"styles": (string)[],"summary": string,"technology_level": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "colors"?: (string)[],"connectivity"?: (string)[],"created_at"?: string,"description"?: string | null,"features"?: (string)[],"hearing_loss_degrees"?: (string)[],"id"?: string,"indicated_for"?: string | null,"is_active"?: boolean,"is_discreet"?: boolean,"is_featured"?: boolean,"label"?: string | null,"name": string,"rechargeable"?: boolean,"seo_description"?: string | null,"seo_title"?: string | null,"slug": string,"sort_order"?: number,"styles"?: (string)[],"summary": string,"technology_level"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "colors"?: (string)[],"connectivity"?: (string)[],"created_at"?: string,"description"?: string | null,"features"?: (string)[],"hearing_loss_degrees"?: (string)[],"id"?: string,"indicated_for"?: string | null,"is_active"?: boolean,"is_discreet"?: boolean,"is_featured"?: boolean,"label"?: string | null,"name"?: string,"rechargeable"?: boolean,"seo_description"?: string | null,"seo_title"?: string | null,"slug"?: string,"sort_order"?: number,"styles"?: (string)[],"summary"?: string,"technology_level"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"leads": {
                  Row: {
                    "consent_at": string,"consent_version": string,"created_at": string,"id": string,"model_id": string | null,"name": string,"notes": string | null,"page_path": string | null,"source": string,"status": Database["public"]['Enums']["lead_status"],"updated_at": string,"utm": NonNullable<Json>,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                    "consent_at": string,"consent_version": string,"created_at"?: string,"id"?: string,"model_id"?: string | null,"name": string,"notes"?: string | null,"page_path"?: string | null,"source": string,"status"?: Database["public"]['Enums']["lead_status"],"updated_at"?: string,"utm"?: NonNullable<Json>,"whatsapp": string
                  }
                  Update: {
                    "consent_at"?: string,"consent_version"?: string,"created_at"?: string,"id"?: string,"model_id"?: string | null,"name"?: string,"notes"?: string | null,"page_path"?: string | null,"source"?: string,"status"?: Database["public"]['Enums']["lead_status"],"updated_at"?: string,"utm"?: NonNullable<Json>,"whatsapp"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "leads_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "hearing_aid_models"
      referencedColumns: ["id"]
    }
                  ]
                },"media": {
                  Row: {
                    "alt": string,"bytes": number | null,"created_at": string,"height": number | null,"id": string,"mime": string | null,"storage_path": string,"updated_at": string,"uploaded_by": string | null,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alt": string,"bytes"?: number | null,"created_at"?: string,"height"?: number | null,"id"?: string,"mime"?: string | null,"storage_path": string,"updated_at"?: string,"uploaded_by"?: string | null,"width"?: number | null
                  }
                  Update: {
                    "alt"?: string,"bytes"?: number | null,"created_at"?: string,"height"?: number | null,"id"?: string,"mime"?: string | null,"storage_path"?: string,"updated_at"?: string,"uploaded_by"?: string | null,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "media_uploaded_by_fkey"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"model_apps": {
                  Row: {
                    "app_accessory_id": string,"created_at": string,"model_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "app_accessory_id": string,"created_at"?: string,"model_id": string,"updated_at"?: string
                  }
                  Update: {
                    "app_accessory_id"?: string,"created_at"?: string,"model_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "model_apps_app_accessory_id_fkey"
      columns: ["app_accessory_id"]
isOneToOne: false
      referencedRelation: "apps_accessories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "model_apps_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "hearing_aid_models"
      referencedColumns: ["id"]
    }
                  ]
                },"patients": {
                  Row: {
                    "anonymized_at": string | null,"consent_at": string,"consent_version": string,"created_at": string,"email": string | null,"id": string,"name": string,"updated_at": string,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                    "anonymized_at"?: string | null,"consent_at": string,"consent_version": string,"created_at"?: string,"email"?: string | null,"id"?: string,"name": string,"updated_at"?: string,"whatsapp": string
                  }
                  Update: {
                    "anonymized_at"?: string | null,"consent_at"?: string,"consent_version"?: string,"created_at"?: string,"email"?: string | null,"id"?: string,"name"?: string,"updated_at"?: string,"whatsapp"?: string
                  }
                  Relationships: [
                    
                  ]
                },"post_models": {
                  Row: {
                    "model_id": string,"post_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "model_id": string,"post_id": string
                  }
                  Update: {
                    "model_id"?: string,"post_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "post_models_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "hearing_aid_models"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_models_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    }
                  ]
                },"post_tags": {
                  Row: {
                    "post_id": string,"tag_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "post_id": string,"tag_id": string
                  }
                  Update: {
                    "post_id"?: string,"tag_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "post_tags_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_tags_tag_id_fkey"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "tags"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "author_name": string,"category_id": string | null,"content_html": string | null,"content_json": Json | null,"cover_media_id": string | null,"cover_title": string | null,"created_at": string,"ethics_checklist": NonNullable<Json>,"excerpt": string | null,"id": string,"published_at": string | null,"reading_minutes": number | null,"search": unknown,"seo_description": string | null,"seo_title": string | null,"slug": string,"sources": NonNullable<Json>,"status": Database["public"]['Enums']["post_status"],"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_name"?: string,"category_id"?: string | null,"content_html"?: string | null,"content_json"?: Json | null,"cover_media_id"?: string | null,"cover_title"?: string | null,"created_at"?: string,"ethics_checklist"?: NonNullable<Json>,"excerpt"?: string | null,"id"?: string,"published_at"?: string | null,"reading_minutes"?: number | null,"search"?: never,"seo_description"?: string | null,"seo_title"?: string | null,"slug": string,"sources"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["post_status"],"title": string,"updated_at"?: string
                  }
                  Update: {
                    "author_name"?: string,"category_id"?: string | null,"content_html"?: string | null,"content_json"?: Json | null,"cover_media_id"?: string | null,"cover_title"?: string | null,"created_at"?: string,"ethics_checklist"?: NonNullable<Json>,"excerpt"?: string | null,"id"?: string,"published_at"?: string | null,"reading_minutes"?: number | null,"search"?: never,"seo_description"?: string | null,"seo_title"?: string | null,"slug"?: string,"sources"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["post_status"],"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "posts_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "posts_cover_media_id_fkey"
      columns: ["cover_media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string,"mfa_required": boolean,"role": Database["public"]['Enums']["app_role"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name": string,"mfa_required"?: boolean,"role": Database["public"]['Enums']["app_role"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string,"mfa_required"?: boolean,"role"?: Database["public"]['Enums']["app_role"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "count": number,"created_at": string,"key": string,"updated_at": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "count"?: number,"created_at"?: string,"key": string,"updated_at"?: string,"window_start": string
                  }
                  Update: {
                    "count"?: number,"created_at"?: string,"key"?: string,"updated_at"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"settings": {
                  Row: {
                    "address_city": string,"address_district": string,"address_number": string,"address_state": string,"address_street": string,"address_zip": string,"booking_horizon_days": number,"booking_min_notice_hours": number,"clinic_name": string,"cnpj": string,"created_at": string,"crfa": string | null,"email": string,"geo_lat": number | null,"geo_lng": number | null,"id": number,"instagram": string,"notification_email": string,"opening_hours": NonNullable<Json>,"phone_landline": string,"phone_mobile": string,"reschedule_deadline_hours": number,"responsible_name": string,"responsible_title": string,"show_crfa": boolean,"show_specialist_title": boolean,"slot_step_minutes": number,"tagline": string,"updated_at": string,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address_city"?: string,"address_district"?: string,"address_number"?: string,"address_state"?: string,"address_street"?: string,"address_zip"?: string,"booking_horizon_days"?: number,"booking_min_notice_hours"?: number,"clinic_name"?: string,"cnpj"?: string,"created_at"?: string,"crfa"?: string | null,"email"?: string,"geo_lat"?: number | null,"geo_lng"?: number | null,"id"?: number,"instagram"?: string,"notification_email"?: string,"opening_hours"?: NonNullable<Json>,"phone_landline"?: string,"phone_mobile"?: string,"reschedule_deadline_hours"?: number,"responsible_name"?: string,"responsible_title"?: string,"show_crfa"?: boolean,"show_specialist_title"?: boolean,"slot_step_minutes"?: number,"tagline"?: string,"updated_at"?: string,"whatsapp"?: string
                  }
                  Update: {
                    "address_city"?: string,"address_district"?: string,"address_number"?: string,"address_state"?: string,"address_street"?: string,"address_zip"?: string,"booking_horizon_days"?: number,"booking_min_notice_hours"?: number,"clinic_name"?: string,"cnpj"?: string,"created_at"?: string,"crfa"?: string | null,"email"?: string,"geo_lat"?: number | null,"geo_lng"?: number | null,"id"?: number,"instagram"?: string,"notification_email"?: string,"opening_hours"?: NonNullable<Json>,"phone_landline"?: string,"phone_mobile"?: string,"reschedule_deadline_hours"?: number,"responsible_name"?: string,"responsible_title"?: string,"show_crfa"?: boolean,"show_specialist_title"?: boolean,"slot_step_minutes"?: number,"tagline"?: string,"updated_at"?: string,"whatsapp"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tags": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"testimonials": {
                  Row: {
                    "authorization_date": string,"authorization_on_file": boolean,"authorization_ref": string | null,"city": string,"created_at": string,"first_name": string,"id": string,"is_visible": boolean,"sort_order": number,"text": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "authorization_date": string,"authorization_on_file": boolean,"authorization_ref"?: string | null,"city": string,"created_at"?: string,"first_name": string,"id"?: string,"is_visible"?: boolean,"sort_order"?: number,"text": string,"updated_at"?: string
                  }
                  Update: {
                    "authorization_date"?: string,"authorization_on_file"?: boolean,"authorization_ref"?: string | null,"city"?: string,"created_at"?: string,"first_name"?: string,"id"?: string,"is_visible"?: boolean,"sort_order"?: number,"text"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "public_settings": {
                  Row: {
                    "address_city": string,"address_district": string,"address_number": string,"address_state": string,"address_street": string,"address_zip": string,"clinic_name": string,"cnpj": string,"crfa": string | null,"email": string,"instagram": string,"opening_hours": NonNullable<Json>,"phone_landline": string,"phone_mobile": string,"responsible_name": string,"responsible_title": string,"show_crfa": boolean,"show_specialist_title": boolean,"tagline": string,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                           "address_city"?: string | null,"address_district"?: string | null,"address_number"?: string | null,"address_state"?: string | null,"address_street"?: string | null,"address_zip"?: string | null,"clinic_name"?: string | null,"cnpj"?: string | null,"crfa"?: never,"email"?: string | null,"instagram"?: string | null,"opening_hours"?: Json | null,"phone_landline"?: string | null,"phone_mobile"?: string | null,"responsible_name"?: string | null,"responsible_title"?: string | null,"show_crfa"?: boolean | null,"show_specialist_title"?: boolean | null,"tagline"?: string | null,"whatsapp"?: string | null
                         }
                        Update: {
                           "address_city"?: string | null,"address_district"?: string | null,"address_number"?: string | null,"address_state"?: string | null,"address_street"?: string | null,"address_zip"?: string | null,"clinic_name"?: string | null,"cnpj"?: string | null,"crfa"?: never,"email"?: string | null,"instagram"?: string | null,"opening_hours"?: Json | null,"phone_landline"?: string | null,"phone_mobile"?: string | null,"responsible_name"?: string | null,"responsible_title"?: string | null,"show_crfa"?: boolean | null,"show_specialist_title"?: boolean | null,"tagline"?: string | null,"whatsapp"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "book_appointment":
{ Args: { "p_cancel_hash": string,"p_consent_at": string,"p_consent_version": string,"p_email": string,"p_interest_model_id": string,"p_modality": Database["public"]['Enums']["appointment_modality"],"p_name": string,"p_reschedule_hash": string,"p_source": string,"p_starts_at": string,"p_type_id": string,"p_utm": Json,"p_whatsapp": string }; Returns: Json
                           },
"cancel_appointment":
{ Args: { "p_token_hash": string }; Returns: Json
                           },
"change_appointment_status":
{ Args: { "p_de": Database["public"]['Enums']["appointment_status"],"p_id": string,"p_para": Database["public"]['Enums']["appointment_status"] }; Returns: Json
                           },
"claim_reminders":
{ Args: { "p_from": string,"p_to": string }; Returns: {
              "claimed_at": string,"email": string,"ends_at": string,"id": string,"modality": Database["public"]['Enums']["appointment_modality"],"name": string,"starts_at": string,"type_name": string
            }[]
                           },
"cleanup_expired_data":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"hit_rate_limit":
{ Args: { "p_key": string,"p_max_hits": number,"p_window_seconds": number }; Returns: boolean
                           },
"insert_lead":
{ Args: { "p_consent_at": string,"p_consent_version": string,"p_model_id": string,"p_name": string,"p_page_path": string,"p_source": string,"p_utm": Json,"p_whatsapp": string }; Returns: Json
                           },
"insert_lead_unless_recent":
{ Args: { "p_consent_at": string,"p_consent_version": string,"p_model_id": string,"p_name": string,"p_page_path": string,"p_source": string,"p_utm": Json,"p_whatsapp": string }; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"list_published_posts":
{ Args: { "p_category": string,"p_limit": number,"p_offset": number,"p_query": string }; Returns: {
              "category_id": string,"category_name": string,"category_slug": string,"cover_alt": string,"cover_path": string,"cover_title": string,"excerpt": string,"id": string,"published_at": string,"reading_minutes": number,"slug": string,"title": string,"total": number
            }[]
                           },
"rate_limit_count":
{ Args: { "p_key": string,"p_window_seconds": number }; Returns: number
                           },
"rate_limit_mark":
{ Args: { "p_key": string }; Returns: undefined
                           },
"release_reminder":
{ Args: { "p_claimed_at": string,"p_id": string }; Returns: boolean
                           },
"reschedule_appointment":
{ Args: { "p_cancel_hash": string,"p_reschedule_hash": string,"p_starts_at": string,"p_token_hash": string }; Returns: Json
                           },
"save_availability":
{ Args: { "p_antecedencia": number,"p_faixas": Json,"p_intervalo": number,"p_reagendar": number }; Returns: undefined
                           }
          }
          Enums: {
            "app_role": "admin"|"recepcao","appointment_modality": "presencial"|"teleconsulta","appointment_status": "pendente"|"confirmado"|"realizado"|"faltou"|"cancelado","lead_status": "novo"|"em_contato"|"avaliacao_agendada"|"adaptado"|"perdido","post_status": "draft"|"scheduled"|"published"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "app_role": ["admin", "recepcao"],"appointment_modality": ["presencial", "teleconsulta"],"appointment_status": ["pendente", "confirmado", "realizado", "faltou", "cancelado"],"lead_status": ["novo", "em_contato", "avaliacao_agendada", "adaptado", "perdido"],"post_status": ["draft", "scheduled", "published"]
          }
        }
} as const
