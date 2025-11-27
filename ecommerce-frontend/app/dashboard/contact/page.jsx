export default function ContactPage() {
  return (
    <div dir="rtl" className="p-6">
      <h1 className="text-2xl font-bold text-blue-700 mb-4">✉️ تواصل معنا</h1>
      <form className="bg-white p-6 rounded-lg shadow w-full max-w-lg">
        <label className="block mb-2 font-medium">الاسم</label>
        <input type="text" className="border rounded w-full p-2 mb-4" />

        <label className="block mb-2 font-medium">البريد الإلكتروني</label>
        <input type="email" className="border rounded w-full p-2 mb-4" />

        <label className="block mb-2 font-medium">الرسالة</label>
        <textarea className="border rounded w-full p-2 mb-4"></textarea>

        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          إرسال
        </button>
      </form>
    </div>
  );
}
