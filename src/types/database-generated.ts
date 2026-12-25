export type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json }

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          role: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          role?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          role?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      clients: {
        Row: {
          id: string
          client_id: string
          name: string
          contact: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          name: string
          contact?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          name?: string
          contact?: Json
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          order_id: string
          client_id: string | null
          status: string
          token: string
          token_expires_at: string
          answers: Json
          design: Json
          settings: Json
          custom_design: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          client_id?: string | null
          status?: string
          token: string
          token_expires_at: string
          answers?: Json
          design?: Json
          settings?: Json
          custom_design?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          client_id?: string | null
          status?: string
          token?: string
          token_expires_at?: string
          answers?: Json
          design?: Json
          settings?: Json
          custom_design?: Json
          created_at?: string
          updated_at?: string
        }
      }
      pages: {
        Row: {
          id: string
          order_id: string
          username: string
          live: boolean
          scan_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          username: string
          live?: boolean
          scan_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          username?: string
          live?: boolean
          scan_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      cards: {
        Row: {
          id: string
          page_id: string
          card_id: string
          finish: string | null
          printed: boolean
          laminated: boolean
          encoded: boolean
          tap_tested: boolean
          delivered: boolean
          qr_code_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          page_id: string
          card_id: string
          finish?: string | null
          printed?: boolean
          laminated?: boolean
          encoded?: boolean
          tap_tested?: boolean
          delivered?: boolean
          qr_code_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          page_id?: string
          card_id?: string
          finish?: string | null
          printed?: boolean
          laminated?: boolean
          encoded?: boolean
          tap_tested?: boolean
          delivered?: boolean
          qr_code_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      jobs: {
        Row: {
          id: string
          order_id: string
          status: string
          attempts: number
          max_attempts: number
          claimed_at: string | null
          heartbeat: string | null
          error: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          status?: string
          attempts?: number
          max_attempts?: number
          claimed_at?: string | null
          heartbeat?: string | null
          error?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          status?: string
          attempts?: number
          max_attempts?: number
          claimed_at?: string | null
          heartbeat?: string | null
          error?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
