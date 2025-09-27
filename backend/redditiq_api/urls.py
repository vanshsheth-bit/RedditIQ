from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('qna.urls')),
    path('api/auth/', include('users.urls')),
    path('api/v1/dev/', include('qna.dev_urls')),
    # Developer API-only schema & docs (use dev urlconf)
    path('api/dev-schema/', SpectacularAPIView.as_view(urlconf='qna.dev_urls'), name='dev-schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='dev-schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='dev-schema'), name='redoc'),
]
