import type { NextConfig } from "next";
const config:NextConfig = {devIndicators:false,poweredByHeader:false,async headers(){return [{source:"/:path*",headers:[{key:"Referrer-Policy",value:"no-referrer"},{key:"Permissions-Policy",value:"camera=(self), microphone=()"}]}]}}
export default config
