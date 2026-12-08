
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "wedding_slug_aliases": {
                  Row: {
                    "created_at": string,"slug": string,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"slug": string,"wedding_id": string
                  }
                  Update: {
                    "created_at"?: string,"slug"?: string,"wedding_id"?: string
                  }
                  Relationships: [

                  ]
                },"admin_notifications": {
                  Row: {
                    "count": number,"created_at": string,"id": number,"kind": string,"limit_at": number,"read_at": string | null,"telegram_sent_at": string | null,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "count": number,"created_at"?: string,"id"?: never,"kind": string,"limit_at": number,"read_at"?: string | null,"telegram_sent_at"?: string | null,"wedding_id": string
                  }
                  Update: {
                    "count"?: number,"created_at"?: string,"id"?: never,"kind"?: string,"limit_at"?: number,"read_at"?: string | null,"telegram_sent_at"?: string | null,"wedding_id"?: string
                  }
                  Relationships: [

                  ]
                },"payments": {
                  Row: {
                    "amount": number,"created_at": string,"currency": string,"id": string,"method": string,"note": string | null,"paid_at": string,"proof_path": string | null,"status": string,"stripe_checkout_session": string | null,"stripe_payment_intent": string | null,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"currency"?: string,"id"?: string,"method": string,"note"?: string | null,"paid_at"?: string,"proof_path"?: string | null,"status"?: string,"stripe_checkout_session"?: string | null,"stripe_payment_intent"?: string | null,"wedding_id": string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"currency"?: string,"id"?: string,"method"?: string,"note"?: string | null,"paid_at"?: string,"proof_path"?: string | null,"status"?: string,"stripe_checkout_session"?: string | null,"stripe_payment_intent"?: string | null,"wedding_id"?: string
                  }
                  Relationships: [

                  ]
                },"audit_log": {
                  Row: {
                    "action": string,"actor": string | null,"after": Json | null,"at": string,"before": Json | null,"id": number,"row_id": string | null,"table_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor"?: string | null,"after"?: Json | null,"at"?: string,"before"?: Json | null,"id"?: never,"row_id"?: string | null,"table_name": string
                  }
                  Update: {
                    "action"?: string,"actor"?: string | null,"after"?: Json | null,"at"?: string,"before"?: Json | null,"id"?: never,"row_id"?: string | null,"table_name"?: string
                  }
                  Relationships: [

                  ]
                },"invitation_visitors": {
                  Row: {
                    "first_seen": string,"last_seen": string,"visitor": string,"visits": number,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "first_seen"?: string,"last_seen"?: string,"visitor": string,"visits"?: number,"wedding_id": string
                  }
                  Update: {
                    "first_seen"?: string,"last_seen"?: string,"visitor"?: string,"visits"?: number,"wedding_id"?: string
                  }
                  Relationships: [

                  ]
                },"plan_limits": {
                  Row: {
                    "level": number,"name": string | null,"photo_limit": number | null,"visitor_limit": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "level": number,"name"?: string | null,"photo_limit"?: number | null,"visitor_limit"?: number | null
                  }
                  Update: {
                    "level"?: number,"name"?: string | null,"photo_limit"?: number | null,"visitor_limit"?: number | null
                  }
                  Relationships: [

                  ]
                },"rate_hits": {
                  Row: {
                    "count": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "count"?: number,"key": string,"window_start": string
                  }
                  Update: {
                    "count"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [

                  ]
                },"admin_users": {
                  Row: {
                    "created_at": string,"role": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"role"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"role"?: string,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"gift_campaigns": {
                  Row: {
                    "created_at": string,"default_view": string,"id": string,"invite_enabled": boolean,"invite_intentions": Json,"invite_text": Json,"invite_title": Json,"shop_url": string | null,"slug": string,"status": string,"subtitle": Json,"title": Json,"updated_at": string,"vip_code": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"default_view"?: string,"id"?: string,"invite_enabled"?: boolean,"invite_intentions"?: Json,"invite_text"?: Json,"invite_title"?: Json,"shop_url"?: string | null,"slug": string,"status"?: string,"subtitle"?: Json,"title"?: Json,"updated_at"?: string,"vip_code"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"default_view"?: string,"id"?: string,"invite_enabled"?: boolean,"invite_intentions"?: Json,"invite_text"?: Json,"invite_title"?: Json,"shop_url"?: string | null,"slug"?: string,"status"?: string,"subtitle"?: Json,"title"?: Json,"updated_at"?: string,"vip_code"?: string | null
                  }
                  Relationships: [

                  ]
                },"gift_items": {
                  Row: {
                    "campaign_id": string,"category": Json,"code": string | null,"created_at": string,"description": Json,"detail_text": Json,"detail_title": Json,"icon": string,"id": string,"kind": string,"position": number,"title": Json
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"category"?: Json,"code"?: string | null,"created_at"?: string,"description"?: Json,"detail_text"?: Json,"detail_title"?: Json,"icon"?: string,"id"?: string,"kind"?: string,"position": number,"title"?: Json
                  }
                  Update: {
                    "campaign_id"?: string,"category"?: Json,"code"?: string | null,"created_at"?: string,"description"?: Json,"detail_text"?: Json,"detail_title"?: Json,"icon"?: string,"id"?: string,"kind"?: string,"position"?: number,"title"?: Json
                  }
                  Relationships: [
                    {
      foreignKeyName: "gift_items_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "gift_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"gift_signups": {
                  Row: {
                    "campaign_id": string,"contact": string,"created_at": string,"id": string,"intention": string | null,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"contact": string,"created_at"?: string,"id"?: string,"intention"?: string | null,"name": string
                  }
                  Update: {
                    "campaign_id"?: string,"contact"?: string,"created_at"?: string,"id"?: string,"intention"?: string | null,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "gift_signups_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "gift_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"guests": {
                  Row: {
                    "created_at": string,"display_name": string,"display_name_my": string | null,"group_name": string | null,"id": string,"opened_at": string | null,"phone": string | null,"table_name": string | null,"token": string,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name": string,"display_name_my"?: string | null,"group_name"?: string | null,"id"?: string,"opened_at"?: string | null,"phone"?: string | null,"table_name"?: string | null,"token": string,"wedding_id": string
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"display_name_my"?: string | null,"group_name"?: string | null,"id"?: string,"opened_at"?: string | null,"phone"?: string | null,"table_name"?: string | null,"token"?: string,"wedding_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "guests_wedding_id_fkey"
      columns: ["wedding_id"]
isOneToOne: false
      referencedRelation: "weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"rsvps": {
                  Row: {
                    "attending": boolean,"created_at": string,"guest_id": string | null,"id": string,"name": string,"note": string | null,"party_size": number,"updated_at": string,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attending": boolean,"created_at"?: string,"guest_id"?: string | null,"id"?: string,"name": string,"note"?: string | null,"party_size"?: number,"updated_at"?: string,"wedding_id": string
                  }
                  Update: {
                    "attending"?: boolean,"created_at"?: string,"guest_id"?: string | null,"id"?: string,"name"?: string,"note"?: string | null,"party_size"?: number,"updated_at"?: string,"wedding_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "rsvps_guest_id_fkey"
      columns: ["guest_id"]
isOneToOne: false
      referencedRelation: "guests"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rsvps_wedding_id_fkey"
      columns: ["wedding_id"]
isOneToOne: false
      referencedRelation: "weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_events": {
                  Row: {
                    "created_at": string,"ends_at": string | null,"id": string,"kind": string,"map_url": string | null,"myanmar_date_text": NonNullable<Json>,"sort_order": number,"starts_at": string,"title": NonNullable<Json>,"venue_address": NonNullable<Json>,"venue_name": NonNullable<Json>,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"ends_at"?: string | null,"id"?: string,"kind"?: string,"map_url"?: string | null,"myanmar_date_text"?: NonNullable<Json>,"sort_order"?: number,"starts_at": string,"title"?: NonNullable<Json>,"venue_address"?: NonNullable<Json>,"venue_name"?: NonNullable<Json>,"wedding_id": string
                  }
                  Update: {
                    "created_at"?: string,"ends_at"?: string | null,"id"?: string,"kind"?: string,"map_url"?: string | null,"myanmar_date_text"?: NonNullable<Json>,"sort_order"?: number,"starts_at"?: string,"title"?: NonNullable<Json>,"venue_address"?: NonNullable<Json>,"venue_name"?: NonNullable<Json>,"wedding_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_events_wedding_id_fkey"
      columns: ["wedding_id"]
isOneToOne: false
      referencedRelation: "weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_photos": {
                  Row: {
                    "alt": NonNullable<Json>,"created_at": string,"height": number,"id": string,"is_cover": boolean,"kind": string,"sort_order": number,"storage_path": string,"wedding_id": string,"width": number
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: NonNullable<Json>,"created_at"?: string,"height": number,"id"?: string,"is_cover"?: boolean,"kind"?: string,"sort_order"?: number,"storage_path": string,"wedding_id": string,"width": number
                  }
                  Update: {
                    "alt"?: NonNullable<Json>,"created_at"?: string,"height"?: number,"id"?: string,"is_cover"?: boolean,"kind"?: string,"sort_order"?: number,"storage_path"?: string,"wedding_id"?: string,"width"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_photos_wedding_id_fkey"
      columns: ["wedding_id"]
isOneToOne: false
      referencedRelation: "weddings"
      referencedColumns: ["id"]
    }
                  ]
                },"weddings": {
                  Row: {
                    "closing_quote": NonNullable<Json>,"cover_text": NonNullable<Json>,"created_at": string,"dress_code": NonNullable<Json>,"family": NonNullable<Json>,"faq": NonNullable<Json>,"gift_methods": NonNullable<Json>,"good_to_know": NonNullable<Json>,"id": string,"invitation_text": NonNullable<Json>,"monogram": string | null,"music_path": string | null,"music_title": string | null,"note": NonNullable<Json>,"partner_one_name": NonNullable<Json>,"partner_two_name": NonNullable<Json>,"public_wishes": boolean,"rsvp_enabled": boolean,"seating_enabled": boolean,"slug": string,"status": string,"story": NonNullable<Json>,"tagline": NonNullable<Json>,"template_key": string,"theme": NonNullable<Json>,"timezone": string,"updated_at": string,"wishes_editable": boolean,"wishes_enabled": boolean,"plan_level": number,"visitor_limit": number | null,"photo_limit": number | null,"expires_at": string | null,"payment_status": string,"payment_note": string | null,"paid_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "closing_quote"?: NonNullable<Json>,"cover_text"?: NonNullable<Json>,"created_at"?: string,"dress_code"?: NonNullable<Json>,"family"?: NonNullable<Json>,"faq"?: NonNullable<Json>,"gift_methods"?: NonNullable<Json>,"good_to_know"?: NonNullable<Json>,"id"?: string,"invitation_text"?: NonNullable<Json>,"monogram"?: string | null,"music_path"?: string | null,"music_title"?: string | null,"note"?: NonNullable<Json>,"partner_one_name": NonNullable<Json>,"partner_two_name": NonNullable<Json>,"public_wishes"?: boolean,"rsvp_enabled"?: boolean,"seating_enabled"?: boolean,"slug": string,"status"?: string,"story"?: NonNullable<Json>,"tagline"?: NonNullable<Json>,"template_key"?: string,"theme"?: NonNullable<Json>,"timezone"?: string,"updated_at"?: string,"wishes_editable"?: boolean,"wishes_enabled"?: boolean,"plan_level"?: number,"visitor_limit"?: number | null,"photo_limit"?: number | null,"expires_at"?: string | null,"payment_status"?: string,"payment_note"?: string | null,"paid_at"?: string | null
                  }
                  Update: {
                    "closing_quote"?: NonNullable<Json>,"cover_text"?: NonNullable<Json>,"created_at"?: string,"dress_code"?: NonNullable<Json>,"family"?: NonNullable<Json>,"faq"?: NonNullable<Json>,"gift_methods"?: NonNullable<Json>,"good_to_know"?: NonNullable<Json>,"id"?: string,"invitation_text"?: NonNullable<Json>,"monogram"?: string | null,"music_path"?: string | null,"music_title"?: string | null,"note"?: NonNullable<Json>,"partner_one_name"?: NonNullable<Json>,"partner_two_name"?: NonNullable<Json>,"public_wishes"?: boolean,"rsvp_enabled"?: boolean,"seating_enabled"?: boolean,"slug"?: string,"status"?: string,"story"?: NonNullable<Json>,"tagline"?: NonNullable<Json>,"template_key"?: string,"theme"?: NonNullable<Json>,"timezone"?: string,"updated_at"?: string,"wishes_editable"?: boolean,"wishes_enabled"?: boolean,"plan_level"?: number,"visitor_limit"?: number | null,"photo_limit"?: number | null,"expires_at"?: string | null,"payment_status"?: string,"payment_note"?: string | null,"paid_at"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"wishes": {
                  Row: {
                    "author_name": string,"created_at": string,"guest_id": string | null,"id": string,"is_hidden": boolean,"message": string,"updated_at": string,"wedding_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_name": string,"created_at"?: string,"guest_id"?: string | null,"id"?: string,"is_hidden"?: boolean,"message": string,"updated_at"?: string,"wedding_id": string
                  }
                  Update: {
                    "author_name"?: string,"created_at"?: string,"guest_id"?: string | null,"id"?: string,"is_hidden"?: boolean,"message"?: string,"updated_at"?: string,"wedding_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wishes_guest_id_fkey"
      columns: ["guest_id"]
isOneToOne: false
      referencedRelation: "guests"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wishes_wedding_id_fkey"
      columns: ["wedding_id"]
isOneToOne: false
      referencedRelation: "weddings"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "admin_wedding_stats": {
              Row: {
                "wedding_id": string | null,"visitor_limit": number | null,"photo_limit": number | null,"photos": number | null,"visitors": number | null,"guests": number | null,"guests_opened": number | null,"rsvp_yes": number | null,"rsvp_no": number | null,"people_coming": number | null,"wishes": number | null,"last_activity": string | null
              }
              Relationships: []
            }
          }
          Functions: {
            "resolve_wedding_alias":
{ Args: { "p_slug": string }; Returns: string | null
                           },
"copy_wedding":
{ Args: { "p_from": string,"p_slug": string,"p_one": Json,"p_two": Json }; Returns: string
                           },
"create_gift_campaign":
{ Args: { "p_slug": string,"p_title": Json,"p_slots"?: number }; Returns: string
                           },
"is_owner":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"move_wedding_photo":
{ Args: { "p_wedding": string,"p_photo": string,"p_step": number }; Returns: undefined
                           },
"set_wedding_cover":
{ Args: { "p_wedding": string,"p_photo": string }; Returns: undefined
                           },
"check_invitation_access":
{ Args: { "p_slug": string,"p_token"?: string,"p_visitor"?: string }; Returns: Json
                           },
"register_invitation_visit":
{ Args: { "p_slug": string,"p_token"?: string,"p_visitor"?: string }; Returns: Json
                           },
"take_rate":
{ Args: { "p_key": string,"p_limit": number,"p_window_seconds": number }; Returns: boolean
                           },
"find_seat":
{ Args: { "p_query": string,"p_slug": string }; Returns: Json
                           },
"get_gift_campaign":
{ Args: { "p_slug": string }; Returns: Json
                           },
"get_invitation":
{ Args: { "p_slug": string,"p_token"?: string }; Returns: Json
                           },
"get_public_wishes":
{ Args: { "p_slug": string }; Returns: {
              "author_name": string,"created_at": string,"message": string
            }[]
                           },
"get_wishes":
{ Args: { "p_slug": string,"p_token": string }; Returns: {
              "author_name": string,"created_at": string,"is_mine": boolean,"message": string
            }[]
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"mark_invitation_opened":
{ Args: { "p_slug": string,"p_token": string }; Returns: undefined
                           },
"submit_gift_signup":
{ Args: { "p_contact": string,"p_intention": string,"p_name": string,"p_slug": string }; Returns: Json
                           },
"submit_public_wish":
{ Args: { "p_author_name": string,"p_message": string,"p_slug": string }; Returns: Json
                           },
"submit_rsvp":
{ Args: { "p_attending": boolean,"p_name": string,"p_note": string,"p_party_size": number,"p_slug": string,"p_token": string }; Returns: Json
                           },
"submit_wish":
{ Args: { "p_author_name": string,"p_message": string,"p_slug": string,"p_token": string }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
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
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
