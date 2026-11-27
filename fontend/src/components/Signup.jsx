import React, { useEffect, useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { toast } from 'sonner';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Eye, EyeOff, Loader2, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useSelector } from 'react-redux';

const Signup = () => {
    const [input, setInput] = useState({
        username: "",
        email: "",
        password: ""
    });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { user } = useSelector(store => store.auth);
    const navigate = useNavigate();

    const changeEventHandler = (e) => {
        setInput({ ...input, [e.target.name]: e.target.value });
    };

    const signupHandler = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const res = await axios.post('http://localhost:8000/api/v1/user/register', input, {
                headers: {
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            if (res.data.success) {
                navigate("/login");
                toast.success(res.data.message);
                setInput({
                    username: "",
                    email: "",
                    password: ""
                });
            }
        } catch (error) {
            console.log(error);
            toast.error(error?.response?.data?.message || "Signup failed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            navigate("/");
        }
    }, [user, navigate]);

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center bg-[#F8F9FC] overflow-hidden px-4 py-10">
            {/* Ambient Gradient Orbs */}
            <div className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-pink-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 -left-28 w-96 h-96 rounded-full bg-violet-400/20 blur-3xl" />

            <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-white/85 backdrop-blur-2xl rounded-3xl border border-white/80 shadow-2xl shadow-slate-200/70 overflow-hidden">
                {/* Left Hero Panel */}
                <div className="hidden md:flex flex-col justify-between p-10 snap-gradient text-white relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/10" />
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                            <Camera size={20} />
                        </div>
                        <span className="font-brand text-3xl tracking-wide">Snapgram</span>
                    </div>

                    <div className="relative z-10 space-y-4 my-auto">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
                            <Sparkles size={13} />
                            Join the community
                        </div>
                        <h2 className="text-3xl font-extrabold leading-tight">
                            Create your profile in seconds.
                        </h2>
                        <p className="text-white/85 text-sm leading-relaxed">
                            Post your favorite snapshots, follow friends, and message in real time.
                        </p>
                    </div>

                    <div className="relative z-10 flex flex-wrap gap-2 text-xs font-medium text-white/90">
                        <span className="px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm">Free Forever</span>
                        <span className="px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm">Fast &amp; Private</span>
                    </div>
                </div>

                {/* Right Form Panel */}
                <form onSubmit={signupHandler} className="p-8 sm:p-10 flex flex-col justify-center gap-5 bg-white">
                    <div className="text-center md:text-left">
                        <div className="md:hidden flex items-center justify-center gap-2 mb-3">
                            <div className="w-9 h-9 rounded-xl snap-gradient flex items-center justify-center text-white">
                                <Camera size={18} />
                            </div>
                            <span className="font-brand text-3xl snap-gradient-text">Snapgram</span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">Create an account</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Sign up to see photos &amp; videos from your friends
                        </p>
                    </div>

                    <div className="space-y-4 mt-1">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                                Username
                            </label>
                            <div className="relative">
                                <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <Input
                                    type="text"
                                    name="username"
                                    placeholder="alex_creates"
                                    value={input.username}
                                    onChange={changeEventHandler}
                                    required
                                    className="pl-10 h-11 rounded-xl border-slate-200 bg-slate-50/70 focus:bg-white focus-visible:ring-pink-500/30"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                                Email
                            </label>
                            <div className="relative">
                                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <Input
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={input.email}
                                    onChange={changeEventHandler}
                                    required
                                    className="pl-10 h-11 rounded-xl border-slate-200 bg-slate-50/70 focus:bg-white focus-visible:ring-pink-500/30"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Create a strong password"
                                    value={input.password}
                                    onChange={changeEventHandler}
                                    required
                                    className="pl-10 pr-10 h-11 rounded-xl border-slate-200 bg-slate-50/70 focus:bg-white focus-visible:ring-pink-500/30"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={loading}
                        className="h-11 rounded-xl snap-gradient-btn text-white font-semibold shadow-lg shadow-pink-500/25 transition-all cursor-pointer mt-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                            </>
                        ) : (
                            "Create Account"
                        )}
                    </Button>

                    <p className="text-center text-sm text-slate-500 mt-1">
                        Already have an account?{" "}
                        <Link to="/login" className="font-semibold text-pink-600 hover:text-pink-700 hover:underline">
                            Login
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Signup;
