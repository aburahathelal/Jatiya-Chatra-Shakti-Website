"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="container" style={{ padding: "8rem 1.25rem", textAlign: "center" }}><p className="section-kicker">সাময়িক সমস্যা</p><h1>এই পৃষ্ঠাটি এখন খোলা যাচ্ছে না</h1><p>অনুগ্রহ করে আবার চেষ্টা করুন।</p><button className="btn btn-primary" type="button" onClick={reset}>আবার চেষ্টা করুন</button></main>;
}
