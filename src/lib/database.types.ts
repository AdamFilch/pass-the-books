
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
            "book_alerts": {
                  Row: {
                    "book_id": string,"club_id": string,"profile_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "book_id": string,"club_id": string,"profile_id": string
                  }
                  Update: {
                    "book_id"?: string,"club_id"?: string,"profile_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "book_alerts_book_id_club_id_fkey"
      columns: ["book_id","club_id"]
isOneToOne: false
      referencedRelation: "books"
      referencedColumns: ["id","club_id"]
    },{
      foreignKeyName: "book_alerts_club_id_profile_id_fkey"
      columns: ["club_id","profile_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"books": {
                  Row: {
                    "added_at": string,"author": string,"card_no": number,"cloth": number,"club_id": string,"cover_url": string | null,"genre": Database["public"]['Enums']["book_genre"],"id": string,"keeper_id": string,"language": string,"loan_days": number,"lost_at": string | null,"owner_id": string | null,"packed_at": string | null,"removed_at": string | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "added_at"?: string,"author": string,"card_no": number,"cloth": number,"club_id": string,"cover_url"?: string | null,"genre": Database["public"]['Enums']["book_genre"],"id"?: string,"keeper_id": string,"language": string,"loan_days"?: number,"lost_at"?: string | null,"owner_id"?: string | null,"packed_at"?: string | null,"removed_at"?: string | null,"title": string
                  }
                  Update: {
                    "added_at"?: string,"author"?: string,"card_no"?: number,"cloth"?: number,"club_id"?: string,"cover_url"?: string | null,"genre"?: Database["public"]['Enums']["book_genre"],"id"?: string,"keeper_id"?: string,"language"?: string,"loan_days"?: number,"lost_at"?: string | null,"owner_id"?: string | null,"packed_at"?: string | null,"removed_at"?: string | null,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "books_club_id_keeper_id_fkey"
      columns: ["club_id","keeper_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "books_club_id_owner_id_fkey"
      columns: ["club_id","owner_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"club_notices": {
                  Row: {
                    "club_id": string,"message": string,"posted_at": string,"posted_by": string
                  }
                  ComputedFields: never
                  Insert: {
                    "club_id": string,"message": string,"posted_at"?: string,"posted_by": string
                  }
                  Update: {
                    "club_id"?: string,"message"?: string,"posted_at"?: string,"posted_by"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "club_notices_club_id_fkey"
      columns: ["club_id"]
isOneToOne: true
      referencedRelation: "clubs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "club_notices_club_id_posted_by_fkey"
      columns: ["club_id","posted_by"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"clubs": {
                  Row: {
                    "admin_limit": number,"book_limit": number,"borrow_limit": number,"created_at": string,"id": string,"join_code": string,"member_limit": number,"name": string,"next_card_no": number,"short_name": string,"time_zone": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_limit"?: number,"book_limit"?: number,"borrow_limit"?: number,"created_at"?: string,"id"?: string,"join_code": string,"member_limit"?: number,"name": string,"next_card_no"?: number,"short_name": string,"time_zone": string
                  }
                  Update: {
                    "admin_limit"?: number,"book_limit"?: number,"borrow_limit"?: number,"created_at"?: string,"id"?: string,"join_code"?: string,"member_limit"?: number,"name"?: string,"next_card_no"?: number,"short_name"?: string,"time_zone"?: string
                  }
                  Relationships: [
                    
                  ]
                },"contact_requests": {
                  Row: {
                    "answered_at": string | null,"book_id": string,"club_id": string,"created_at": string,"expires_at": string,"id": string,"lender_id": string,"requester_id": string,"status": Database["public"]['Enums']["request_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "answered_at"?: string | null,"book_id": string,"club_id": string,"created_at"?: string,"expires_at"?: string,"id"?: string,"lender_id": string,"requester_id": string,"status"?: Database["public"]['Enums']["request_status"]
                  }
                  Update: {
                    "answered_at"?: string | null,"book_id"?: string,"club_id"?: string,"created_at"?: string,"expires_at"?: string,"id"?: string,"lender_id"?: string,"requester_id"?: string,"status"?: Database["public"]['Enums']["request_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "contact_requests_book_id_club_id_fkey"
      columns: ["book_id","club_id"]
isOneToOne: false
      referencedRelation: "books"
      referencedColumns: ["id","club_id"]
    },{
      foreignKeyName: "contact_requests_club_id_lender_id_fkey"
      columns: ["club_id","lender_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "contact_requests_club_id_requester_id_fkey"
      columns: ["club_id","requester_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"donations": {
                  Row: {
                    "book_id": string,"club_id": string,"created_at": string,"donor_id": string,"id": string,"reviewed_by": string | null,"status": Database["public"]['Enums']["donation_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "book_id": string,"club_id": string,"created_at"?: string,"donor_id": string,"id"?: string,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["donation_status"]
                  }
                  Update: {
                    "book_id"?: string,"club_id"?: string,"created_at"?: string,"donor_id"?: string,"id"?: string,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["donation_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "donations_book_id_club_id_fkey"
      columns: ["book_id","club_id"]
isOneToOne: false
      referencedRelation: "books"
      referencedColumns: ["id","club_id"]
    },{
      foreignKeyName: "donations_club_id_donor_id_fkey"
      columns: ["club_id","donor_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "donations_club_id_reviewed_by_fkey"
      columns: ["club_id","reviewed_by"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"keeper_transfers": {
                  Row: {
                    "admin_reason": string | null,"book_id": string,"club_id": string,"created_at": string,"created_by": string,"from_confirmed_at": string | null,"from_id": string,"id": string,"status": Database["public"]['Enums']["transfer_status"],"to_confirmed_at": string | null,"to_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_reason"?: string | null,"book_id": string,"club_id": string,"created_at"?: string,"created_by": string,"from_confirmed_at"?: string | null,"from_id": string,"id"?: string,"status"?: Database["public"]['Enums']["transfer_status"],"to_confirmed_at"?: string | null,"to_id": string
                  }
                  Update: {
                    "admin_reason"?: string | null,"book_id"?: string,"club_id"?: string,"created_at"?: string,"created_by"?: string,"from_confirmed_at"?: string | null,"from_id"?: string,"id"?: string,"status"?: Database["public"]['Enums']["transfer_status"],"to_confirmed_at"?: string | null,"to_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "keeper_transfers_book_id_club_id_fkey"
      columns: ["book_id","club_id"]
isOneToOne: false
      referencedRelation: "books"
      referencedColumns: ["id","club_id"]
    },{
      foreignKeyName: "keeper_transfers_club_id_created_by_fkey"
      columns: ["club_id","created_by"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "keeper_transfers_club_id_from_id_fkey"
      columns: ["club_id","from_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "keeper_transfers_club_id_to_id_fkey"
      columns: ["club_id","to_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"loan_extensions": {
                  Row: {
                    "club_id": string,"created_at": string,"id": string,"loan_id": string,"requested_due_on": string,"status": Database["public"]['Enums']["extension_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "club_id": string,"created_at"?: string,"id"?: string,"loan_id": string,"requested_due_on": string,"status"?: Database["public"]['Enums']["extension_status"]
                  }
                  Update: {
                    "club_id"?: string,"created_at"?: string,"id"?: string,"loan_id"?: string,"requested_due_on"?: string,"status"?: Database["public"]['Enums']["extension_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "loan_extensions_loan_id_club_id_fkey"
      columns: ["loan_id","club_id"]
isOneToOne: false
      referencedRelation: "loans"
      referencedColumns: ["id","club_id"]
    }
                  ]
                },"loan_notes": {
                  Row: {
                    "author_id": string,"club_id": string,"created_at": string,"loan_id": string,"note": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id": string,"club_id": string,"created_at"?: string,"loan_id": string,"note": string
                  }
                  Update: {
                    "author_id"?: string,"club_id"?: string,"created_at"?: string,"loan_id"?: string,"note"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "loan_notes_club_id_author_id_fkey"
      columns: ["club_id","author_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "loan_notes_loan_id_club_id_fkey"
      columns: ["loan_id","club_id"]
isOneToOne: false
      referencedRelation: "loans"
      referencedColumns: ["id","club_id"]
    }
                  ]
                },"loans": {
                  Row: {
                    "book_id": string,"borrower_id": string,"borrower_returned_at": string | null,"closed_at": string | null,"closed_by": string | null,"club_id": string,"created_at": string,"due_on": string | null,"handed_over_at": string | null,"id": string,"lender_id": string,"status": Database["public"]['Enums']["loan_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "book_id": string,"borrower_id": string,"borrower_returned_at"?: string | null,"closed_at"?: string | null,"closed_by"?: string | null,"club_id": string,"created_at"?: string,"due_on"?: string | null,"handed_over_at"?: string | null,"id"?: string,"lender_id": string,"status"?: Database["public"]['Enums']["loan_status"]
                  }
                  Update: {
                    "book_id"?: string,"borrower_id"?: string,"borrower_returned_at"?: string | null,"closed_at"?: string | null,"closed_by"?: string | null,"club_id"?: string,"created_at"?: string,"due_on"?: string | null,"handed_over_at"?: string | null,"id"?: string,"lender_id"?: string,"status"?: Database["public"]['Enums']["loan_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "loans_book_id_club_id_fkey"
      columns: ["book_id","club_id"]
isOneToOne: false
      referencedRelation: "books"
      referencedColumns: ["id","club_id"]
    },{
      foreignKeyName: "loans_club_id_borrower_id_fkey"
      columns: ["club_id","borrower_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "loans_club_id_closed_by_fkey"
      columns: ["club_id","closed_by"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "loans_club_id_lender_id_fkey"
      columns: ["club_id","lender_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"meetup_guests": {
                  Row: {
                    "club_id": string,"meetup_id": string,"profile_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "club_id": string,"meetup_id": string,"profile_id": string
                  }
                  Update: {
                    "club_id"?: string,"meetup_id"?: string,"profile_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meetup_guests_club_id_profile_id_fkey"
      columns: ["club_id","profile_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "meetup_guests_meetup_id_club_id_fkey"
      columns: ["meetup_id","club_id"]
isOneToOne: false
      referencedRelation: "meetups"
      referencedColumns: ["id","club_id"]
    }
                  ]
                },"meetups": {
                  Row: {
                    "club_id": string,"created_at": string,"host_id": string,"id": string,"meets_at": string,"meets_on": string,"note": string | null,"place": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "club_id": string,"created_at"?: string,"host_id": string,"id"?: string,"meets_at": string,"meets_on": string,"note"?: string | null,"place": string,"title": string
                  }
                  Update: {
                    "club_id"?: string,"created_at"?: string,"host_id"?: string,"id"?: string,"meets_at"?: string,"meets_on"?: string,"note"?: string | null,"place"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meetups_club_id_host_id_fkey"
      columns: ["club_id","host_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    }
                  ]
                },"member_contacts": {
                  Row: {
                    "profile_id": string,"updated_at": string,"whatsapp_number": string
                  }
                  ComputedFields: never
                  Insert: {
                    "profile_id": string,"updated_at"?: string,"whatsapp_number": string
                  }
                  Update: {
                    "profile_id"?: string,"updated_at"?: string,"whatsapp_number"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "member_contacts_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"memberships": {
                  Row: {
                    "asked_at": string,"club_id": string,"decided_by": string | null,"joined_at": string | null,"profile_id": string,"role": Database["public"]['Enums']["membership_role"],"status": Database["public"]['Enums']["membership_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "asked_at"?: string,"club_id": string,"decided_by"?: string | null,"joined_at"?: string | null,"profile_id": string,"role"?: Database["public"]['Enums']["membership_role"],"status"?: Database["public"]['Enums']["membership_status"]
                  }
                  Update: {
                    "asked_at"?: string,"club_id"?: string,"decided_by"?: string | null,"joined_at"?: string | null,"profile_id"?: string,"role"?: Database["public"]['Enums']["membership_role"],"status"?: Database["public"]['Enums']["membership_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "memberships_club_id_decided_by_fkey"
      columns: ["club_id","decided_by"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "memberships_club_id_fkey"
      columns: ["club_id"]
isOneToOne: false
      referencedRelation: "clubs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "memberships_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "actor_id": string | null,"body": string,"book_id": string | null,"club_id": string,"created_at": string,"dedupe_key": string | null,"id": string,"loan_id": string | null,"meetup_id": string | null,"profile_id": string,"read_at": string | null,"title": string,"type": Database["public"]['Enums']["notification_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"body": string,"book_id"?: string | null,"club_id": string,"created_at"?: string,"dedupe_key"?: string | null,"id"?: string,"loan_id"?: string | null,"meetup_id"?: string | null,"profile_id": string,"read_at"?: string | null,"title": string,"type": Database["public"]['Enums']["notification_type"]
                  }
                  Update: {
                    "actor_id"?: string | null,"body"?: string,"book_id"?: string | null,"club_id"?: string,"created_at"?: string,"dedupe_key"?: string | null,"id"?: string,"loan_id"?: string | null,"meetup_id"?: string | null,"profile_id"?: string,"read_at"?: string | null,"title"?: string,"type"?: Database["public"]['Enums']["notification_type"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_book_id_club_id_fkey"
      columns: ["book_id","club_id"]
isOneToOne: false
      referencedRelation: "books"
      referencedColumns: ["id","club_id"]
    },{
      foreignKeyName: "notifications_club_id_actor_id_fkey"
      columns: ["club_id","actor_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "notifications_club_id_profile_id_fkey"
      columns: ["club_id","profile_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["club_id","profile_id"]
    },{
      foreignKeyName: "notifications_loan_id_club_id_fkey"
      columns: ["loan_id","club_id"]
isOneToOne: false
      referencedRelation: "loans"
      referencedColumns: ["id","club_id"]
    },{
      foreignKeyName: "notifications_meetup_id_club_id_fkey"
      columns: ["meetup_id","club_id"]
isOneToOne: false
      referencedRelation: "meetups"
      referencedColumns: ["id","club_id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "auth_user_id": string | null,"created_at": string,"deleted_at": string | null,"id": string,"name": string,"push_due": boolean,"push_enabled": boolean,"push_meetups": boolean,"push_requests": boolean,"username": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "auth_user_id"?: string | null,"created_at"?: string,"deleted_at"?: string | null,"id"?: string,"name": string,"push_due"?: boolean,"push_enabled"?: boolean,"push_meetups"?: boolean,"push_requests"?: boolean,"username"?: string | null
                  }
                  Update: {
                    "auth_user_id"?: string | null,"created_at"?: string,"deleted_at"?: string | null,"id"?: string,"name"?: string,"push_due"?: boolean,"push_enabled"?: boolean,"push_meetups"?: boolean,"push_requests"?: boolean,"username"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"push_tokens": {
                  Row: {
                    "last_seen_at": string,"profile_id": string,"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "last_seen_at"?: string,"profile_id": string,"token": string
                  }
                  Update: {
                    "last_seen_at"?: string,"profile_id"?: string,"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_tokens_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reviews": {
                  Row: {
                    "club_id": string,"comment": string | null,"created_at": string,"loan_id": string,"stars": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "club_id": string,"comment"?: string | null,"created_at"?: string,"loan_id": string,"stars": number,"updated_at"?: string
                  }
                  Update: {
                    "club_id"?: string,"comment"?: string | null,"created_at"?: string,"loan_id"?: string,"stars"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_loan_id_club_id_fkey"
      columns: ["loan_id","club_id"]
isOneToOne: false
      referencedRelation: "loans"
      referencedColumns: ["id","club_id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "open_request_count":
{ Args: { "p_book_id": string }; Returns: number
                           },
"read_notification":
{ Args: { "p_id": string }; Returns: undefined
                           },
"register_push_token":
{ Args: { "p_token": string }; Returns: undefined
                           },
"remove_push_token":
{ Args: { "p_token": string }; Returns: undefined
                           },
"save_notification_settings":
{ Args: { "p_due": boolean,"p_meetups": boolean,"p_push": boolean,"p_requests": boolean }; Returns: undefined
                           }
          }
          Enums: {
            "book_genre": "Fiction"|"Fantasy and Sci-Fi"|"Mystery and Thriller"|"Romance"|"Biography"|"History"|"Self-Help"|"Business"|"Children and Young Adult"|"Comics"|"Religion"|"Other","donation_status": "offered"|"accepted"|"declined"|"withdrawn","extension_status": "pending"|"approved"|"declined"|"cancelled","loan_status": "awaiting_borrower"|"active"|"returned"|"cancelled"|"expired"|"lost"|"damaged"|"closed","membership_role": "owner"|"admin"|"member","membership_status": "pending"|"approved"|"rejected"|"paused"|"left","notification_type": "join_asked"|"join_approved"|"join_rejected"|"admin_given"|"admin_removed"|"owner_given"|"request_new"|"request_reminder"|"request_accepted"|"request_declined"|"request_closed"|"request_expired"|"handover_to_confirm"|"handover_reminder"|"handover_confirmed"|"handover_refused"|"handover_expired"|"due_soon"|"due_today"|"overdue"|"extension_asked"|"extension_approved"|"extension_declined"|"return_said"|"return_confirmed"|"loan_lost"|"loan_damaged"|"loan_closed"|"book_back"|"keeper_change"|"offer_new"|"offer_accepted"|"offer_declined"|"meetup_changed"|"meetup_cancelled","request_status": "pending"|"accepted"|"declined"|"cancelled"|"expired"|"closed","transfer_status": "pending"|"completed"|"cancelled"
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
            "book_genre": ["Fiction", "Fantasy and Sci-Fi", "Mystery and Thriller", "Romance", "Biography", "History", "Self-Help", "Business", "Children and Young Adult", "Comics", "Religion", "Other"],"donation_status": ["offered", "accepted", "declined", "withdrawn"],"extension_status": ["pending", "approved", "declined", "cancelled"],"loan_status": ["awaiting_borrower", "active", "returned", "cancelled", "expired", "lost", "damaged", "closed"],"membership_role": ["owner", "admin", "member"],"membership_status": ["pending", "approved", "rejected", "paused", "left"],"notification_type": ["join_asked", "join_approved", "join_rejected", "admin_given", "admin_removed", "owner_given", "request_new", "request_reminder", "request_accepted", "request_declined", "request_closed", "request_expired", "handover_to_confirm", "handover_reminder", "handover_confirmed", "handover_refused", "handover_expired", "due_soon", "due_today", "overdue", "extension_asked", "extension_approved", "extension_declined", "return_said", "return_confirmed", "loan_lost", "loan_damaged", "loan_closed", "book_back", "keeper_change", "offer_new", "offer_accepted", "offer_declined", "meetup_changed", "meetup_cancelled"],"request_status": ["pending", "accepted", "declined", "cancelled", "expired", "closed"],"transfer_status": ["pending", "completed", "cancelled"]
          }
        }
} as const
