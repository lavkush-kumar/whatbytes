from django.urls import path
from . import views

urlpatterns = [
    path('', views.mapping_list, name='mapping_list'),
    path('<int:mapping_id>/', views.mapping_detail, name='mapping_detail'),
]