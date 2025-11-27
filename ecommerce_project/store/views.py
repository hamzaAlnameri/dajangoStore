from rest_framework import viewsets ,status ,generics,permissions
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated ,AllowAny,IsAdminUser
from rest_framework.decorators import api_view, permission_classes,action
from .serializers import UserSerializer
from rest_framework_simplejwt.tokens import RefreshToken ,TokenError
from .models import Category, Product, Cart, CartItem, Order, OrderItem, Payment,User , CustomerProfile
from .serializers import (
    CategorySerializer,
    ProductSerializer,
    CartSerializer,
    CartItemSerializer,
    OrderSerializer,
    OrderItemSerializer,
    PaymentSerializer,
    RegisterSerializer,
    UserSerializer,
)



# 🔹 ViewSet لعرض المستخدمين
class UserViewSet(viewsets.ModelViewSet):
    """
    عرض وتعديل المستخدمين.
    يسمح فقط للمشرفين والمديرين (superusers) بالحذف أو التعديل.
    """
    queryset = User.objects.all().order_by("-id")
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]

    def destroy(self, request, *args, **kwargs):
        # 🛡️ السماح فقط للمدير بالحذف
        if not request.user.is_superuser:
            return Response(
                {"detail": "❌ لا تملك صلاحيات لحذف المستخدمين."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().destroy(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        # 🛡️ السماح فقط للمشرف أو المدير بالتعديل
        if not (request.user.is_staff or request.user.is_superuser):
            return Response(
                {"detail": "❌ لا تملك صلاحيات لتعديل المستخدمين."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().update(request, *args, **kwargs)



class RegisterView(APIView):
    def post(self, request):
        username = request.data.get("username")
        email = request.data.get("email")
        password = request.data.get("password")

        if not username or not password:
            return Response({"error": "يجب إدخال اسم المستخدم وكلمة المرور"}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({"error": "اسم المستخدم موجود مسبقًا"}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(username=username, email=email, password=password)
        # ✅ جعل المستخدم الجديد عميلًا وليس موظفًا
        user.is_staff = False
        user.is_superuser = False
        user.save()

        # إنشاء ملف العميل (اختياري)
        CustomerProfile.objects.create(user=user)

        return Response({"message": "تم إنشاء الحساب بنجاح، يمكنك تسجيل الدخول الآن"}, status=status.HTTP_201_CREATED)

    
    
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes=[permissions.AllowAny]

    def destroy(self, request, *args, **kwargs):
        category = self.get_object()
        products_count = category.products.count()  # عدد المنتجات المرتبطة بهذا التصنيف

        if products_count > 0:
            return Response(
                {
                    "error": "❌ لا يمكن حذف هذا الصنف لأنه مرتبط بمنتجات موجودة. "
                             "سيتم حذف جميع المنتجات التابعة له إذا تم الحذف."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        category.delete()
        return Response(
            {"message": "✅ تم حذف الصنف بنجاح."},
            status=status.HTTP_204_NO_CONTENT
        )
  

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes=[permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        # ✅ هنا مكان الطباعة
        print("📦 البيانات المستلمة:", request.data)
        print("📸 الملفات المستلمة:", request.FILES)

        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        else:
            print("❌ أخطاء:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
   
    


class CartViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    # 🛒 عرض السلة
    def list(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)

    # ➕ إضافة منتج للسلة
    def create(self, request):
        product_id = request.data.get("product_id")
        quantity = int(request.data.get("quantity", 1))

        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({"error": "المنتج غير موجود"}, status=status.HTTP_404_NOT_FOUND)

        cart, _ = Cart.objects.get_or_create(user=request.user)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product)

        if not created:
            item.quantity += quantity
        else:
            item.quantity = quantity
        item.save()

        return Response({"success": "تمت إضافة المنتج للسلة"}, status=status.HTTP_200_OK)

    # 🔁 تعديل كمية منتج
    def update(self, request, pk=None):
        try:
            item = CartItem.objects.get(id=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({"error": "العنصر غير موجود في السلة"}, status=status.HTTP_404_NOT_FOUND)

        new_quantity = int(request.data.get("quantity", 1))
        if new_quantity <= 0:
            item.delete()
            return Response({"success": "تم حذف المنتج من السلة"}, status=status.HTTP_200_OK)

        item.quantity = new_quantity
        item.save()
        return Response({"success": "تم تحديث الكمية بنجاح"}, status=status.HTTP_200_OK)

    # ❌ حذف منتج من السلة
    def destroy(self, request, pk=None):
        try:
            item = CartItem.objects.get(id=pk, cart__user=request.user)
            item.delete()
            return Response({"success": "تم حذف المنتج من السلة"}, status=status.HTTP_200_OK)
        except CartItem.DoesNotExist:
            return Response({"error": "العنصر غير موجود"}, status=status.HTTP_404_NOT_FOUND)

    
    # ✅ دالة التحويل إلى طلب
    @action(detail=False, methods=["post"], url_path="checkout")
    def checkout_cart(self, request):
        cart = Cart.objects.filter(user=request.user).first()

        if not cart or not cart.items.exists():
            return Response({"error": "السلة فارغة"}, status=status.HTTP_400_BAD_REQUEST)

        total = sum(item.product.price * item.quantity for item in cart.items.all())

        # إنشاء الطلب
        order = Order.objects.create(
            user=request.user,
            total_price=total,
            status="pending",
        )

        # نقل العناصر من السلة إلى الطلب
        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price_at_purchase=item.product.price,
            )

        # حذف السلة
        cart.items.all().delete()

        return Response({
            "message": "تم إنشاء الطلب بنجاح",
            "order_id": order.id,
            "total": total,
        }, status=status.HTTP_201_CREATED)

class CartItemViewSet(viewsets.ModelViewSet):
    queryset = CartItem.objects.all()
    serializer_class = CartItemSerializer
    permission_classes=[IsAuthenticated]


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes=[IsAuthenticated]

    def perform_create(self, serializer):
    # السماح فقط للعملاء بإنشاء طلبات
       if self.request.user.is_staff:
          raise PermissionDenied("لا يمكن للموظفين إنشاء طلبات شراء")
       serializer.save(customer=self.request.user)



class OrderItemViewSet(viewsets.ModelViewSet):
    queryset = OrderItem.objects.all()
    serializer_class = OrderItemSerializer
    permission_classes=[IsAuthenticated]


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes=[IsAuthenticated]




class LoginWithEmailView(APIView):
    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        user = authenticate(username=username, password=password)
        if user is None:
            return Response({"error": "اسم المستخدم أو كلمة المرور غير صحيحة"}, status=status.HTTP_401_UNAUTHORIZED)

        refresh = RefreshToken.for_user(user)
        return Response({
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
            "username": user.username,
            "email": user.email,
        })

        

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    user = request.user
    serializer = UserSerializer(user)
    return Response(serializer.data)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def inventory_summary(request):
    products = Product.objects.all().values('id', 'name', 'stock', 'price')
    total_products = products.count()
    total_stock = sum(p['stock'] for p in products)
    total_value = sum(p['stock'] * p['price'] for p in products)
    return Response({
        "total_products": total_products,
        "total_stock": total_stock,
        "total_value": total_value,
        "products": list(products)
    })





@api_view(["POST"])
def cookie_login(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(username=username, password=password)
    if user is None:
        return Response({"error": "بيانات الدخول غير صحيحة"}, status=status.HTTP_401_UNAUTHORIZED)

    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    refresh_token = str(refresh)

    response = Response({
        "message": "تم تسجيل الدخول بنجاح",
        "user": user.username
    }, status=status.HTTP_200_OK)

    # ✅ لاحظ الإعدادات هنا
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="Lax",
        path="/"
    )
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,
        samesite="Lax",
        path="/"
    )

    return response






@api_view(["POST"])
def refresh_token_view(request):
    refresh_token = request.COOKIES.get("refresh_token")

    if not refresh_token:
        return Response({"error": "لم يتم العثور على refresh token"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        refresh = RefreshToken(refresh_token)
        new_access = str(refresh.access_token)

        response = Response({"access_token": new_access}, status=status.HTTP_200_OK)
        response.set_cookie(
            key="access_token",
            value=new_access,
            httponly=True,
            secure=False,
            samesite="Lax",
            path="/"
        )
        return response

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_401_UNAUTHORIZED)


