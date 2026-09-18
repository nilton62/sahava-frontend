# Domain Model

## Bounded contexts
Catalog: Product, Category, ProductPrice, ProductImage.
Inventory: Inventory, StockMovement.
Commerce: Cart, CartItem, Order, OrderItem, Payment.
Identity: Profile, UserRole, Address.
Reservation: Reservation, ReservationSlot.
Content: Page, PageSection, Testimonial, FAQ.
CRM: ContactRequest, Notification.
Audit: AuditLog.

No crear entidades sin necesidad de negocio.
