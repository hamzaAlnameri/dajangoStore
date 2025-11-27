from rest_framework.response import Response
from rest_framework import permissions
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from rest_framework.decorators import api_view, permission_classes

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)
    if user is None:
        return Response({"error": "بيانات الدخول غير صحيحة"}, status=401)

    refresh = RefreshToken.for_user(user)
    response = Response({"success": "تم تسجيل الدخول بنجاح"}, status=200)

    response.set_cookie(
        key='access_token',
        value=str(refresh.access_token),
        httponly=True,
        secure=False,
        samesite='Lax'
    )
    response.set_cookie(
        key='refresh_token',
        value=str(refresh),
        httponly=True,
        secure=False,
        samesite='Lax'
    )
    return response

@api_view(['POST'])
def logout_view(request):
    response = Response({"success": "تم تسجيل الخروج"}, status=200)
    response.delete_cookie('access_token')
    response.delete_cookie('refresh_token')
    return response
