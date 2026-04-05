import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { Lock, Shield, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isLoggingIn = loginStatus === "logging-in";

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error("Login error:", error);
      if (error?.message === "User is already authenticated") {
        queryClient.clear();
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-neon-cyan/5 blur-3xl animate-pulse-glow" />
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-neon-purple/5 blur-3xl animate-pulse-glow"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="w-16 h-16 rounded-2xl glass glow-cyan flex items-center justify-center mb-4"
          >
            <img
              src="/assets/generated/safehub-logo-transparent.dim_48x48.png"
              alt="SafeHub"
              className="w-10 h-10 object-contain"
            />
          </motion.div>
          <h1 className="text-4xl font-bold text-neon-gradient mb-1">
            SafeHub
          </h1>
          <p className="text-muted-foreground text-sm">
            Connect safely, share freely.
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-bright rounded-2xl p-8 glow-card">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-foreground mb-2">
              Welcome Back
            </h2>
            <p className="text-muted-foreground text-sm">
              Sign in to access the community
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              {
                icon: Shield,
                label: "Secure Identity",
                color: "text-neon-cyan",
              },
              { icon: Users, label: "Community", color: "text-neon-purple" },
              { icon: Zap, label: "Real-time Feed", color: "text-neon-cyan" },
              { icon: Lock, label: "Privacy First", color: "text-neon-purple" },
            ].map(({ icon: Icon, label, color }) => (
              <div
                key={label}
                className="flex items-center gap-2 glass rounded-xl p-3"
              >
                <Icon className={`w-4 h-4 ${color}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>

          <Button
            data-ocid="auth.primary_button"
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full h-12 rounded-xl font-semibold text-sm bg-gradient-to-r from-neon-cyan to-neon-purple text-background hover:opacity-90 transition-opacity glow-cta border-0"
          >
            {isLoggingIn ? "Connecting..." : "Sign In with Internet Identity"}
          </Button>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Secured by the Internet Computer Protocol
          </p>
        </div>
      </motion.div>
    </div>
  );
}
