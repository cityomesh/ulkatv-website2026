// // src/components/UserLogin/UserLoginpage.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Shield,
  Zap,
  Loader2,
} from "lucide-react";

const API_BASE_URL = "https://partners.ulka.tv/api/index.php/v1";
const AUTH_KEY = "xqibkznznwb29de15s44";

interface ProfileAccount {
  id: string | number;
  stbno?: string;
  brand_id?: string | number;
  bouque?: unknown[];
}

interface ProfileApiResponse {
  success?: boolean;
  status?: number;
  data?: {
    profile?: {
      name?: string;
      operator?: string;
      operator_contactno?: string;
      mobile_no?: string;
      email?: string;
      sublocation_details?: { operator_id?: string | number };
    };
    accounts?: ProfileAccount[];
  };
}

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      // 1️⃣ LOGIN API (Directly calling ULKA API)
      const loginRes = await fetch(`${API_BASE_URL}/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authkey: AUTH_KEY,
        },
        body: JSON.stringify({
          LoginForm: {
            username: username.trim(),
            password: password,
          },
        }),
      });

      const loginData = await loginRes.json();
      console.log("[Login] Login response:", loginData);

      if (
        !loginRes.ok ||
        !loginData.success ||
        !loginData.data?.access_token
      ) {
        console.error("[Login] Failed: Invalid credentials");
        alert("Invalid username or password. Please try again.");
        setLoading(false);
        return;
      }

      const token: string = loginData.data.access_token;
      const subscriberId = String(loginData.data.subscriber_id ?? "0");
      
      // account_id is an array, take the first value
      const rawAccountId = loginData.data.account_id;
      const accountId = Array.isArray(rawAccountId)
        ? String(rawAccountId[0] ?? subscriberId)
        : String(rawAccountId ?? subscriberId);

      // 2️⃣ Store Login Data in LocalStorage
      localStorage.setItem("access_token", token);
      if (loginData.data.auth_token) {
        localStorage.setItem("auth_token", loginData.data.auth_token);
      }
      localStorage.setItem("subscriberId", subscriberId);
      localStorage.setItem("accountId", accountId);
      localStorage.setItem("username", loginData.data.username || username.trim());
      localStorage.setItem("name", loginData.data.name || "");
      
      // Store LCO Details directly from Login Response
      localStorage.setItem("lcoOperator", loginData.data.operator_lbl || "");
      localStorage.setItem("lcoName", loginData.data.contact_person || "");
      localStorage.setItem("lcoPhone", loginData.data.opt_mobile_no || "");
      localStorage.setItem("lcoEmail", loginData.data.email || "");


      // ✅ Store BOTH tokens
      localStorage.setItem("access_token", loginData.data.access_token);   // For Profile
      localStorage.setItem("auth_token", loginData.data.auth_token);       // For Bouquet List
      localStorage.setItem("subscriberId", String(loginData.data.subscriber_id));
      localStorage.setItem("accountId", Array.isArray(loginData.data.account_id) 
        ? String(loginData.data.account_id[0]) 
        : String(loginData.data.account_id));


      // 3️⃣ PROFILE API (Directly calling ULKA API)
      // Postman: /subscriber/profile/:subscriberId
      const profileRes = await fetch(
        `${API_BASE_URL}/subscriber/profile/${subscriberId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            authkey: AUTH_KEY,
          },
        }
      );

      const profileData: ProfileApiResponse = await profileRes.json();
      console.log("[Login] Profile response:", profileData);

      if (
        profileData.success &&
        profileData.data
      ) {
        const account = profileData.data.accounts?.[0];
        const profile = profileData.data.profile;

        // Store Account Details
        if (account) {
          if (account.stbno) localStorage.setItem("stbno", account.stbno);
          if (account.brand_id) localStorage.setItem("brandId", String(account.brand_id));
          
          // ✅ Store Active Packs (from account.bouque) — This is the key!
          if (account.bouque && Array.isArray(account.bouque)) {
            localStorage.setItem("packs", JSON.stringify(account.bouque));
          }
        }

        // Store Profile Details (Update LCO details dynamically)
        if (profile) {
          if (profile.name) localStorage.setItem("profileName", profile.name);
          localStorage.setItem("lcoOperator", profile.operator || "");
          localStorage.setItem("lcoName", profile.name || "");
          localStorage.setItem("lcoPhone", profile.operator_contactno || profile.mobile_no || "");
          localStorage.setItem("lcoEmail", profile.email || "");
          
          if (profile.sublocation_details?.operator_id) {
            localStorage.setItem("operatorId", String(profile.sublocation_details.operator_id));
          }
        }

        console.log("[Login] Profile & Packs stored successfully.");
      } else {
        console.warn("[Login] Profile fetch failed, using fallback data.");
      }

      // ✅ Success flag
      localStorage.setItem("show_login_success", "1");
      localStorage.setItem(
        "login_success_name",
        loginData.data.name || loginData.data.username || username.trim()
      );

      // Redirect to Dashboard
      setTimeout(() => router.push("/dashboard"), 400);

    } catch (err) {
      console.error("Login Error:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* ═══════════ LEFT: Hero Panel ═══════════ */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-red-600 via-red-500 to-orange-500 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-white rounded-full" />
          <div className="absolute top-1/3 -right-32 w-80 h-80 bg-white rounded-full" />
          <div className="absolute -bottom-40 left-1/4 w-96 h-96 bg-white rounded-full" />
        </div>

        <div className="relative flex flex-col items-center justify-center w-full p-12 text-center">
          <div className="mb-10">
            <Image
              src="/tv (2).png"
              alt="ULKA TV Logo"
              width={260}
              height={130}
              priority
              className="mx-auto object-contain"
            />
          </div>

          <h1 className="text-5xl xl:text-6xl font-black leading-tight text-white mb-5">
            Welcome
            <br />
            Back.
          </h1>

          <p className="text-lg text-white/90 font-medium max-w-md leading-relaxed mb-12">
            Manage your cable TV subscription, recharge instantly, and never
            miss your favourite channels.
          </p>

          <div className="space-y-4 w-full max-w-sm">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/15">
              <div className="w-11 h-11 rounded-xl bg-white/25 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm text-white">Instant Recharge</p>
                <p className="text-xs text-white/80">Top up your account in seconds</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/15">
              <div className="w-11 h-11 rounded-xl bg-white/25 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm text-white">Secure Payments</p>
                <p className="text-xs text-white/80">Your transactions are always protected</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/15">
              <div className="w-11 h-11 rounded-xl bg-white/25 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm text-white">Manage Everything</p>
                <p className="text-xs text-white/80">Packs, channels & account in one place</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-white/70 font-medium mt-12">
            © {new Date().getFullYear()} ULKA TV — All rights reserved
          </p>
        </div>
      </div>

      {/* ═══════════ RIGHT: Login Form ═══════════ */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex flex-col items-center mb-8">
            <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-lg shadow-red-200 mb-3">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <p className="text-sm font-bold text-gray-900 uppercase tracking-widest">
              ULKA TV
            </p>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight mb-2">
              Sign <span className="text-red-600">In</span>
            </h2>
            <p className="text-sm text-gray-500">
              Enter your credentials to access your account
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                Username
              </label>
              <div className="relative group">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-600 transition-colors pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Enter your username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl text-gray-900 text-sm font-medium placeholder-gray-400 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all disabled:bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                Password
              </label>
              <div className="relative group">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-600 transition-colors pointer-events-none"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                  className="w-full pl-12 pr-12 py-3.5 bg-white border border-gray-200 rounded-2xl text-gray-900 text-sm font-medium placeholder-gray-400 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all disabled:bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`group w-full py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                loading
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white shadow-lg shadow-red-200 hover:shadow-red-300 hover:scale-[1.01]"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-[11px] text-gray-400 mt-10 leading-relaxed">
            By signing in, you agree to our{" "}
            <a href="#" className="text-red-600 hover:underline font-bold">
              Terms
            </a>{" "}
            &amp;{" "}
            <a href="#" className="text-red-600 hover:underline font-bold">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
