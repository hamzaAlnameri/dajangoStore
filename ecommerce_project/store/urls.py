from rest_framework.routers import DefaultRouter
from .views import RegisterView, LoginWithEmailView, profile_view
from .views_auth import login_view, logout_view
#لتوليد التوكين
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenVerifyView
from django.urls import path, include
from . import views
from rest_framework import routers
from .views import (
    CategoryViewSet,
    ProductViewSet,
    CartViewSet,
    CartItemViewSet,
    OrderViewSet,
    OrderItemViewSet,
    PaymentViewSet,
    RegisterView,
    LoginWithEmailView,
    UserViewSet,
    inventory_summary,
    cookie_login,
   # checkout_cart,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'products', ProductViewSet)
router.register(r'cart', CartViewSet, basename='cart')
router.register(r'cart-items', CartItemViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'order-items', OrderItemViewSet)
router.register(r'payments', PaymentViewSet)
router.register(r'users', UserViewSet)


urlpatterns = [
    path('', include(router.urls)),
    path('login/', login_view),
    path("login/", cookie_login, name="cookie_login"),
    path('logout/', logout_view),
    path('register/', RegisterView.as_view(), name='register'),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path("token/verify/", TokenVerifyView.as_view(), name="token_verify"),
    path('api/login/', LoginWithEmailView.as_view(), name='login'),
    path('profile/', profile_view, name='profile'),
    path("inventory/", inventory_summary, name="inventory"),
    path("cart/", views.CartViewSet.as_view({"get": "list", "post": "create"})),
    path("cart/update/<int:pk>/", views.CartViewSet.as_view({"put": "update"})),
    path("cart/remove/", views.CartViewSet.as_view({"delete": "destroy"})),
    path("cart/checkout/", views.CartViewSet.as_view({"post": "checkout"})),
   # path('cart/checkout/', checkout_cart, name='checkout-cart'),
]  
