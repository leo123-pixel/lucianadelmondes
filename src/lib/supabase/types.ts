
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "apps_accessories": {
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
                    "address_city": string,"address_district": string,"address_number": string,"address_state": string,"address_street": string,"address_zip": string,"booking_min_notice_hours": number,"clinic_name": string,"cnpj": string,"created_at": string,"crfa": string | null,"email": string,"geo_lat": number | null,"geo_lng": number | null,"id": number,"instagram": string,"notification_email": string,"opening_hours": NonNullable<Json>,"phone_landline": string,"phone_mobile": string,"reschedule_deadline_hours": number,"responsible_name": string,"responsible_title": string,"show_crfa": boolean,"show_specialist_title": boolean,"slot_step_minutes": number,"tagline": string,"updated_at": string,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address_city"?: string,"address_district"?: string,"address_number"?: string,"address_state"?: string,"address_street"?: string,"address_zip"?: string,"booking_min_notice_hours"?: number,"clinic_name"?: string,"cnpj"?: string,"created_at"?: string,"crfa"?: string | null,"email"?: string,"geo_lat"?: number | null,"geo_lng"?: number | null,"id"?: number,"instagram"?: string,"notification_email"?: string,"opening_hours"?: NonNullable<Json>,"phone_landline"?: string,"phone_mobile"?: string,"reschedule_deadline_hours"?: number,"responsible_name"?: string,"responsible_title"?: string,"show_crfa"?: boolean,"show_specialist_title"?: boolean,"slot_step_minutes"?: number,"tagline"?: string,"updated_at"?: string,"whatsapp"?: string
                  }
                  Update: {
                    "address_city"?: string,"address_district"?: string,"address_number"?: string,"address_state"?: string,"address_street"?: string,"address_zip"?: string,"booking_min_notice_hours"?: number,"clinic_name"?: string,"cnpj"?: string,"created_at"?: string,"crfa"?: string | null,"email"?: string,"geo_lat"?: number | null,"geo_lng"?: number | null,"id"?: number,"instagram"?: string,"notification_email"?: string,"opening_hours"?: NonNullable<Json>,"phone_landline"?: string,"phone_mobile"?: string,"reschedule_deadline_hours"?: number,"responsible_name"?: string,"responsible_title"?: string,"show_crfa"?: boolean,"show_specialist_title"?: boolean,"slot_step_minutes"?: number,"tagline"?: string,"updated_at"?: string,"whatsapp"?: string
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
            "hit_rate_limit":
{ Args: { "p_key": string,"p_max_hits": number,"p_window_seconds": number }; Returns: boolean
                           },
"insert_lead_unless_recent":
{ Args: { "p_consent_at": string,"p_consent_version": string,"p_model_id": string,"p_name": string,"p_page_path": string,"p_source": string,"p_utm": Json,"p_whatsapp": string }; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           }
          }
          Enums: {
            "app_role": "admin"|"recepcao","lead_status": "novo"|"em_contato"|"avaliacao_agendada"|"adaptado"|"perdido"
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
            "app_role": ["admin", "recepcao"],"lead_status": ["novo", "em_contato", "avaliacao_agendada", "adaptado", "perdido"]
          }
        }
} as const
