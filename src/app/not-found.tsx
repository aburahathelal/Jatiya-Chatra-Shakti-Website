import Link from "next/link";

export default function NotFound() {
  return <main className="container" style={{ padding: "8rem 1.25rem", textAlign: "center" }}><p className="section-kicker">৪০৪</p><h1>পৃষ্ঠাটি পাওয়া যায়নি</h1><p>ঠিকানাটি যাচাই করে আবার চেষ্টা করুন।</p><Link className="btn btn-primary" href="/">হোমপেজে ফিরুন</Link></main>;
}
