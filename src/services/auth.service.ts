import { supabaseAdmin } from "../config/supabase";
import prisma from "../config/prisma";
import { AppError } from "../utils/helpers";

export class AuthService {
  async register(data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) {
    // Create user in Supabase Auth
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true,
        user_metadata: { full_name: data.fullName, phone: data.phone },
      });

    if (authError) {
      if (authError.message.includes("already")) {
        throw new AppError(409, "CONFLICT", "Email sudah terdaftar");
      }
      throw new AppError(400, "VALIDATION_ERROR", authError.message);
    }

    // Create user in our database
    const user = await prisma.user.create({
      data: {
        supabaseId: authData.user.id,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
      },
    });

    // Sign in to get session tokens
    const { data: signInData, error: signInError } =
      await supabaseAdmin.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

    if (signInError) {
      throw new AppError(500, "INTERNAL_ERROR", "Gagal membuat session");
    }

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        isFarmer: user.isFarmer,
        createdAt: user.createdAt,
      },
      session: {
        accessToken: signInData.session!.access_token,
        refreshToken: signInData.session!.refresh_token,
        expiresAt: signInData.session!.expires_at,
      },
    };
  }

  async login(email: string, password: string) {
    const { data: signInData, error } =
      await supabaseAdmin.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      throw new AppError(401, "UNAUTHORIZED", "Email atau password salah");
    }

    const user = await prisma.user.findUnique({
      where: { supabaseId: signInData.user.id },
    });

    if (!user) {
      throw new AppError(404, "NOT_FOUND", "User tidak ditemukan");
    }

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        isFarmer: user.isFarmer,
        createdAt: user.createdAt,
      },
      session: {
        accessToken: signInData.session!.access_token,
        refreshToken: signInData.session!.refresh_token,
        expiresAt: signInData.session!.expires_at,
      },
    };
  }

  async logout(token: string) {
    const { error } = await supabaseAdmin.auth.admin.signOut(token);
    if (error) {
      // Non-fatal: token may already be invalid
      console.warn("Logout warning:", error.message);
    }
  }

  async refreshToken(refreshToken: string) {
    const { data, error } = await supabaseAdmin.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      throw new AppError(401, "UNAUTHORIZED", "Refresh token tidak valid");
    }

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: data.session.expires_at,
    };
  }

  async googleAuth(idToken: string) {
    const { data, error } = await supabaseAdmin.auth.signInWithIdToken({
      provider: "google",
      token: idToken,
    });

    if (error || !data.user) {
      throw new AppError(401, "UNAUTHORIZED", "Google authentication gagal");
    }

    // Upsert user in our database
    let user = await prisma.user.findUnique({
      where: { supabaseId: data.user.id },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          supabaseId: data.user.id,
          fullName:
            data.user.user_metadata?.full_name ||
            data.user.email?.split("@")[0] ||
            "User",
          email: data.user.email!,
          phone: data.user.phone || null,
          avatar: data.user.user_metadata?.avatar_url || null,
        },
      });
    }

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        isFarmer: user.isFarmer,
        createdAt: user.createdAt,
      },
      session: {
        accessToken: data.session!.access_token,
        refreshToken: data.session!.refresh_token,
        expiresAt: data.session!.expires_at,
      },
    };
  }
}

export const authService = new AuthService();
