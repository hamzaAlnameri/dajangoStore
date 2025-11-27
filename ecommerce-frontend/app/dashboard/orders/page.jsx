export default function OrdersPage() {
  return (
    <div dir="rtl" className="p-6">
      <h1 className="text-2xl font-bold text-blue-700 mb-4">🧾 إدارة الطلبات</h1>
      <table className="w-full bg-white rounded-lg shadow">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="p-3">رقم الطلب</th>
            <th className="p-3">العميل</th>
            <th className="p-3">الإجمالي</th>
            <th className="p-3">الحالة</th>
            <th className="p-3">الإجراءات</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t">
            <td className="p-3">#1023</td>
            <td className="p-3">خالد عبد الله</td>
            <td className="p-3">250 ريال</td>
            <td className="p-3 text-green-600">تم التسليم</td>
            <td className="p-3 space-x-2">
              <button className="bg-yellow-500 text-white px-3 py-1 rounded">تعديل</button>
              <button className="bg-red-600 text-white px-3 py-1 rounded">حذف</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
