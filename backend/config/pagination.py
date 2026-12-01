from rest_framework.pagination import PageNumberPagination


class StandardPagination(PageNumberPagination):
    """Phân trang chuẩn, cho phép client truyền ?page_size=N (tối đa 100)."""
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 100
