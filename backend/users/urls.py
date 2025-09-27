from django.urls import path
from .views import (
    RegisterView, MeView, LoginView, 
    RefreshView, LogoutView, LogoutAllDevicesView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='token_obtain_pair'),
    path('refresh/', RefreshView.as_view(), name='token_refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('logout-all/', LogoutAllDevicesView.as_view(), name='logout_all'),
    path('me/', MeView.as_view(), name='me'),
]
