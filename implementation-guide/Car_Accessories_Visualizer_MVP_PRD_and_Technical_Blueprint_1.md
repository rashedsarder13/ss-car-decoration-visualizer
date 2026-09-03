**CAR ACCESSORIES VISUALIZER & APPOINTMENT PLATFORM**

*MVP Product Requirements Document + Full-Stack Technical Blueprint + AI
Implementation Playbook*

Version: 1.0 \| Status: Development Blueprint \| Architecture: Next.js
Full-Stack \| Primary Goal: Launch quickly for one physical
car-accessories shop

# 1. Executive Summary

The product is a lightweight digital showroom and appointment-booking
platform for a single physical car-accessories shop. Customers select a
generic vehicle type, browse accessories, visually preview selected
products on a 3D vehicle, review an estimated setup, optionally download
a PDF summary, and book an installation appointment.

The MVP deliberately avoids a large marketplace, multiple garages,
online checkout, WhatsApp automation, and expensive vehicle-specific
CAD. The first release uses a small library of generic vehicle 3D models
and configuration-driven accessory mapping. The same architecture can
later support exact vehicle models, multiple shops, payments, inventory,
and richer 3D assets.

# 2. Product Vision

Make buying and installing car accessories feel like configuring a car
online: choose the vehicle, see compatible accessories, preview the
setup visually, understand the estimated cost, and reserve an
installation slot.

# 2.1 MVP Success Criteria

-   A first-time customer can understand the UI without reading a long
    instruction manual.

-   A customer can reach a visual configuration in a few clear steps.

-   Accessory selection updates the 3D scene or visual representation
    immediately.

-   A customer can review selected items and estimated price before
    booking.

-   Appointment availability is limited to the shop\'s configured
    operating window, maximum 11 hours/day.

-   A confirmed booking is stored and visible in the admin panel.

-   Customer and shop receive appointment confirmation by email.

-   The booking confirmation contains shop contact/location information
    and a map link.

-   Admin can view appointments and change job status to completed.

-   Products, categories, vehicle categories, gallery, shop information,
    and booking settings can be managed without changing application
    code where practical.

# 3. Business Model

The initial business model is commission/revenue-share with the existing
physical shop. The website acts as a digital acquisition and conversion
channel. The shop performs the actual product sale and installation.

-   No online payment is required for MVP.

-   Customer books an installation/service appointment rather than
    purchasing through an e-commerce checkout.

-   Pricing may be an estimate; final price is confirmed by the shop.

-   The platform should record the selected configuration and booking so
    the shop can process the customer efficiently.

-   Marketing focus: local SEO, social media, search ads/content,
    referrals, and shop signage/QR code.

# 4. Scope

# 4.1 In Scope

-   Public responsive website.

-   Home/shop introduction and clear primary CTA.

-   Vehicle category selection.

-   Generic vehicle 3D preview.

-   Accessory categories and products.

-   Configuration-driven 3D accessory mapping.

-   Exterior 360°/orbit viewing where supported.

-   Interior viewing mode where the selected generic asset supports it.

-   Live selected-product summary.

-   Estimated pricing.

-   PDF configuration summary.

-   Appointment calendar.

-   Available time slots from 9:00 AM to 8:00 PM, maximum 11 hours of
    booking window per day.

-   Customer information form.

-   Booking confirmation page.

-   Email confirmation to customer and shop.

-   Shop location/map and gallery.

-   Minimal protected admin panel.

-   Appointment list, details, filtering, status updates, and
    completion.

-   Product/category/gallery/shop-setting management at MVP-appropriate
    depth.

-   SEO metadata, sitemap, robots, and local-business content.

-   Basic security, validation, logging, and error handling.

# 4.2 Explicitly Out of Scope for MVP

-   Multiple garages/marketplace.

-   Customer accounts and passwords.

-   Online payments.

-   WhatsApp/SMS automation.

-   Real-time inventory synchronization.

-   Vehicle manufacturer CAD/licensing.

-   Exact fitment guarantee for every vehicle model.

-   AI-generated 3D vehicle creation.

-   Native Android/iOS apps.

-   Advanced staff scheduling.

-   Complex CRM.

-   Automatic final invoicing.

# 5. User Experience Principles

-   The interface must be self-explanatory: show the next action instead
    of presenting a manual.

-   Use progressive disclosure: vehicle first, accessories second,
    preview third, booking last.

-   Keep a persistent configuration summary visible on desktop and
    accessible on mobile.

-   Use familiar labels such as Select Your Car, Choose Accessories,
    Preview Your Setup, and Book Installation.

-   Show visual product cards with image, short name, price/estimate,
    and selection state.

-   Never make the user guess what changed: highlight selected products
    and update the total visibly.

-   Always provide Back, Reset, and Continue actions.

-   Clearly label generic visualization as a preview rather than
    promising exact fitment.

# 6. Customer Journey

1.  Landing page → understand service and see primary CTA.

2.  Select vehicle category → Sedan / SUV / MPV-Microbus / Large SUV /
    Pickup.

3.  3D showroom loads → user can orbit/rotate and switch
    exterior/interior view when supported.

4.  Choose accessory category → Seat Covers / Floor Mats / Steering
    Covers / Dashboard Mats / Lighting / Audio / Cameras / Interior
    Accessories / Exterior Accessories.

5.  Choose a product → selected accessory appears on the appropriate
    mapped 3D object or material.

6.  Repeat selections across categories.

7.  Review setup → selected products, estimated total, vehicle category,
    and notes.

8.  Download PDF if desired.

9.  Book Installation → choose available date and one available time
    slot.

10. Enter name, phone, and email.

11. Confirm booking → receive confirmation page and email.

# 7. Information Architecture

  -----------------------------------------------------------------------
  **Route**               **Purpose**             **Access**
  ----------------------- ----------------------- -----------------------
  /                       Homepage and conversion Public
                          entry point             

  /customizer             Vehicle + accessory     Public
                          visualizer              

  /booking                Appointment booking     Public

  /booking/success        Booking confirmation    Public

  /gallery                Shop/work gallery       Public

  /contact                Shop                    Public
                          information/location    

  /admin/login            Admin authentication    Public entry

  /admin                  Admin dashboard         Protected

  /admin/appointments     Appointment management  Protected

  /admin/products         Product management      Protected

  /admin/categories       Category management     Protected

  /admin/vehicles         Generic vehicle         Protected
                          management              

  /admin/gallery          Gallery management      Protected

  /admin/settings         Shop + booking settings Protected
  -----------------------------------------------------------------------

# 8. Homepage UI Requirements

-   Header: logo/shop name, Home, Customize, Gallery, Contact, and a
    prominent Book/Customize CTA.

-   Hero: short value proposition, visual car/accessories imagery,
    primary CTA.

-   Quick 3-step explanation: Select Vehicle → Customize → Book
    Installation.

-   Popular accessory categories.

-   Shop gallery preview.

-   Shop information section before the footer: photos, services, phone,
    address, map.

-   Footer: shop name, address, phone, email, opening hours, map link,
    social links if applicable.

-   Mobile-first responsive design.

# 9. Vehicle Selection & Generic Vehicle Strategy

MVP should not depend on exact vehicle make/model geometry. Use generic
vehicle categories with carefully selected representative 3D models.

  -------------------------------------------------------------------------------
  **Vehicle Category**    **Representative Use**          **Initial Priority**
  ----------------------- ------------------------------- -----------------------
  Sedan                   Premio/Axio/Allion/Grace-like   P0
                          sedans                          

  SUV                     Harrier/CR-V/X-Trail-like SUVs  P0

  MPV / Microbus          Noah/Voxy/Serena-like vehicles  P0

  Large SUV               Pajero/Prado/Land Cruiser-like  P1
                          vehicles                        

  Pickup                  Common pickup proportions       P1
  -------------------------------------------------------------------------------

The UI should say that the visualization is a representative/generic
preview. Do not imply that a generic model proves exact compatibility
with a customer\'s specific car.

# 10. 3D / Visual Technology

Recommended stack: React Three Fiber + Three.js + Drei inside Next.js.
Three.js provides the rendering engine; React Three Fiber provides React
integration. GLB/GLTF is the preferred asset format.

-   Use compressed, optimized GLB assets.

-   Use Draco and/or Meshopt compression where appropriate.

-   Use KTX2/Basis textures when the asset pipeline supports them.

-   Lazy-load vehicle scenes and heavy accessory assets.

-   Use environment lighting and controlled camera presets.

-   Provide a lightweight fallback image/2D preview for low-power
    devices or failed 3D loads.

-   Do not place every accessory asset into the initial page bundle.

-   Keep each vehicle scene organized with stable semantic object names.

# 11. Generic Vehicle Asset Requirements

-   Low/medium-poly web-ready geometry.

-   Named meshes for accessory anchor zones.

-   Exterior body, wheels, windows, lights, and interior should be
    separated where practical.

-   Interior scene should expose seats, steering wheel, floor,
    dashboard, door panels, and relevant accessory anchor objects.

-   Origin, scale, rotation, and camera positions must be standardized.

-   Each asset must include a documented license/source and usage
    permission.

-   Do not download or ship a model merely because it is publicly
    viewable; verify its license before commercial use.

# 12. Free/Low-Cost Asset Research Sources

Use these as discovery sources, not as an automatic permission to use
every model commercially. License verification is mandatory for each
asset.

  -----------------------------------------------------------------------
  **Source**              **What to Search**      **Use Rule**
  ----------------------- ----------------------- -----------------------
  Sketchfab               free generic car /      Check individual
                          sedan / SUV / MPV       license; commercial use
                          GLB/GLTF                varies.

  CGTrader                free low-poly car /     Check individual asset
                          vehicle                 license and
                                                  redistribution terms.

  TurboSquid              free low-poly vehicle   Check individual asset
                                                  license; many assets
                                                  are commercial-only.

  Blend Swap              generic vehicle Blender Check license; convert
                          assets                  to GLB after permitted
                                                  use.

  Poly Pizza              low-poly vehicle assets Check current
                                                  asset/license terms
                                                  before commercial
                                                  deployment.

  Kenney / other          generic supporting      Useful for UI/scene
  permissive asset        environment assets      support; verify current
  libraries                                       license.
  -----------------------------------------------------------------------

Recommended research workflow: shortlist → download legally → record
source URL/license/author → optimize in Blender → rename meshes → export
GLB → test in browser → store asset metadata.

# 13. Accessory Categories

  ----------------------------------------------------------------------------
  **Category**            **Examples**                 **3D Mapping Approach**
  ----------------------- ---------------------------- -----------------------
  Seat Covers             Full seat cover, seat        Replace seat material
                          design/color                 or overlay accessory
                                                       mesh

  Floor Mats              Front/rear mats              Accessory mesh
                                                       positioned on floor
                                                       anchors

  Steering Covers         Leather/stitched cover       Accessory mesh around
                                                       steering wheel

  Dashboard Mats          Dashboard top mat            Accessory mesh or
                                                       material overlay

  Lighting                Headlight/ambient/interior   Swap material/light
                          lighting                     object or visual
                                                       accessory

  Audio                   Sound system/head            Replace/add
                          unit/speakers                dashboard/door objects

  360 Camera              Camera kit                   Add camera accessory
                                                       mesh at mapped anchors

  Tissue Box / Interior   Tissue box, holders,         Accessory mesh at
  Items                   organizers                   interior anchor

  Exterior Accessories    Spoiler, trim, garnish, etc. Mapped accessory mesh;
                                                       future scope if fitment
                                                       is validated
  ----------------------------------------------------------------------------

# 14. Configuration-Driven Product Mapping

The critical design decision is to keep accessory placement outside
hard-coded UI logic. Products should reference a vehicle category and
one or more 3D mapping definitions.

Conceptual JSON example:

{\
\"vehicleCategory\": \"sedan\",\
\"scene\": \"/models/vehicles/sedan.glb\",\
\"cameraPresets\": {\
\"exterior\": { \"position\": \[4, 2.2, 5\], \"target\": \[0, 1, 0\] },\
\"interior\": { \"position\": \[0.2, 1.1, 0.8\], \"target\": \[0, 1, 0\]
}\
},\
\"anchors\": {\
\"driverSeat\": \"Seat_Driver\",\
\"passengerSeat\": \"Seat_Passenger\",\
\"frontFloor\": \"Floor_Front\",\
\"steering\": \"Steering_Wheel\",\
\"dashboard\": \"Dashboard_Top\"\
}\
}

Product mapping example:

{\
\"productId\": \"seat-cover-001\",\
\"vehicleCategory\": \"sedan\",\
\"type\": \"mesh\",\
\"targetAnchor\": \"driverSeat\",\
\"asset\": \"/models/accessories/seat-cover-001.glb\",\
\"transform\": {\
\"position\": \[0, 0, 0\],\
\"rotation\": \[0, 0, 0\],\
\"scale\": \[1, 1, 1\]\
},\
\"materialOverrides\": {\
\"leather\": \"/textures/seat-cover-black.webp\"\
}\
}

Exact field names can be adjusted during implementation, but the
principle is fixed: product data, asset data, target anchor, transform,
material, visibility, and compatibility should be data-driven.

# 15. Product Data Model

  -----------------------------------------------------------------------
  **Field**               **Type**                **Purpose**
  ----------------------- ----------------------- -----------------------
  id                      UUID/string             Unique product ID

  name                    string                  Customer-facing name

  slug                    string                  SEO-friendly identifier

  categoryId              UUID/string             Accessory category

  description             text                    Short product
                                                  description

  price                   decimal                 Estimated selling price

  priceType               enum                    fixed / starting_from /
                                                  estimate

  images                  array                   Product images

  vehicleCategories       array                   Compatible generic
                                                  categories

  mappingConfig           JSON                    3D mapping
                                                  configuration

  isActive                boolean                 Visibility

  sortOrder               integer                 Display order

  createdAt/updatedAt     datetime                Audit timestamps
  -----------------------------------------------------------------------

# 16. Booking Rules

-   Default shop window: 9:00 AM--8:00 PM.

-   This is an 11-hour maximum daily booking window.

-   MVP default slot length: 1 hour, producing 11 slots if the start/end
    convention is 9--10 through 7--8.

-   Admin should be able to configure slot duration later without
    changing core booking logic.

-   A slot cannot be double-booked beyond its configured capacity.

-   MVP default capacity should be 1 booking per slot unless the
    physical shop explicitly decides otherwise.

-   Only future available dates should be selectable.

-   Past dates and unavailable/full slots must be disabled.

-   Booking should have statuses: pending, confirmed, in_progress,
    completed, cancelled.

-   MVP may auto-confirm a booking after successful validation; the shop
    can change status from admin.

-   No WhatsApp/SMS is required in MVP.

# 17. Appointment Booking Flow

12. Customer clicks Book Installation.

13. System displays available dates based on shop settings.

14. Customer selects a date.

15. System displays available time slots.

16. Customer selects one slot.

17. Customer enters full name, phone, and email.

18. System shows final booking summary including vehicle category,
    selected accessories, estimated price, date, time, and shop
    information.

19. Server validates the request and atomically creates the appointment.

20. Server sends confirmation email to customer and shop.

21. Customer sees confirmation page with booking ID and map/location
    information.

# 18. Email Requirements

-   Customer confirmation email: booking ID, customer name, vehicle
    category, selected accessories, estimated total, date, time, shop
    name, phone, address, and map link.

-   Shop email: booking ID, customer contact details, configuration
    summary, estimated total, date, time, and customer notes.

-   Email must be generated server-side.

-   Use a transactional email provider or SMTP-compatible service
    configured through environment variables.

-   Do not expose SMTP credentials to the client.

# 19. PDF Configuration Summary

-   Shop logo/name.

-   Customer information if available.

-   Selected generic vehicle category.

-   Selected products grouped by category.

-   Product thumbnails where useful.

-   Estimated total.

-   Appointment date/time if already booked.

-   Shop address, phone, and map link.

-   Disclaimer that visual configuration is a representative preview and
    final fitment/price is confirmed by the shop.

# 20. Shop Information & Gallery

-   Header should expose location/contact information in an accessible
    way.

-   A dedicated shop section before the footer should include
    photos/gallery, address, phone, opening hours, and embedded or
    linked map.

-   Footer repeats core location/contact details.

-   Booking confirmation must include shop location/map information.

-   Gallery images should be optimized and lazy-loaded.

-   Admin can upload, delete, reorder, and caption gallery images.

# 21. Admin Panel

The admin panel is intentionally minimal. It exists to operate the shop,
not to become a full ERP.

  -----------------------------------------------------------------------
  **Module**                          **MVP Features**
  ----------------------------------- -----------------------------------
  Dashboard                           Today\'s bookings, pending jobs,
                                      completed jobs, quick actions

  Appointments                        List, search, filter, view details,
                                      status update, notes

  Products                            Create/edit/activate/deactivate
                                      products, images, price, category,
                                      mapping JSON

  Categories                          Create/edit/reorder categories

  Vehicles                            Manage generic vehicle categories
                                      and scene asset references

  Gallery                             Upload/delete/reorder images

  Settings                            Shop information, map URL, opening
                                      window, slot duration/capacity,
                                      notification email

  Admin Account                       Change password; secure logout
  -----------------------------------------------------------------------

Appointment details should support work notes and operational
information such as installed products, final bill, installation notes,
and before/after photos if the shop chooses to record them.

# 22. Admin Authentication & Security

-   Protect all /admin/\* routes except /admin/login.

-   Use secure, server-side session authentication or a well-maintained
    authentication library.

-   Store passwords only as strong password hashes; never plaintext.

-   Use secure, httpOnly cookies for sessions where applicable.

-   Rate-limit login attempts.

-   Validate all admin mutations server-side.

-   Enforce authorization on every protected API/action, not only in the
    UI.

-   Keep secrets in environment variables.

-   Add CSRF protections appropriate to the chosen auth/session
    architecture.

-   Log important admin mutations.

# 23. Recommended Next.js Full-Stack Architecture

Use one Next.js application. Do not create a separate Express/Nest
backend for MVP.

-   Next.js App Router.

-   Server Components by default.

-   Client Components only where interaction is required: 3D canvas,
    product selection, calendar, forms.

-   Route Handlers for API-style endpoints where a clear HTTP boundary
    is useful.

-   Server Actions may be used for internal form mutations where
    appropriate.

-   ORM: Prisma or Drizzle; choose one and standardize.

-   Database: PostgreSQL recommended for production.

-   Object storage/CDN for 3D models and images when local deployment is
    insufficient.

-   React Three Fiber + Three.js + Drei for visualization.

-   Zod for server/client validation.

-   React Hook Form for complex forms.

-   Email provider/SMTP integration.

-   PDF generation can be server-side or client-side depending on final
    PDF requirements.

# 24. Suggested Project Structure

src/\
app/\
(public)/\
page.tsx\
customizer/page.tsx\
booking/page.tsx\
booking/success/page.tsx\
gallery/page.tsx\
contact/page.tsx\
admin/\
login/page.tsx\
page.tsx\
appointments/page.tsx\
products/page.tsx\
categories/page.tsx\
vehicles/page.tsx\
gallery/page.tsx\
settings/page.tsx\
api/\
appointments/\
products/\
categories/\
vehicles/\
gallery/\
settings/\
email/\
components/\
ui/\
layout/\
customizer/\
vehicle/\
accessories/\
booking/\
admin/\
lib/\
db/\
auth/\
validation/\
email/\
pdf/\
pricing/\
availability/\
three/\
config/\
vehicles/\
mappings/\
types/\
hooks/\
public/\
models/\
textures/\
images/

# 25. Core Database Entities

  -----------------------------------------------------------------------
  **Entity**                          **Key Data**
  ----------------------------------- -----------------------------------
  AdminUser                           id, email, passwordHash, createdAt,
                                      updatedAt

  VehicleCategory                     id, name, slug, sceneUrl,
                                      configJson, active

  AccessoryCategory                   id, name, slug, image, active,
                                      sortOrder

  Product                             id, categoryId, name, slug,
                                      description, price, priceType,
                                      images, active

  ProductMapping                      id, productId, vehicleCategoryId,
                                      targetAnchor, assetUrl,
                                      transformJson, materialJson

  Appointment                         id, bookingCode, customerName,
                                      phone, email, vehicleCategoryId,
                                      selectedItemsJson, estimatedTotal,
                                      date, startTime, endTime, status,
                                      notes

  GalleryImage                        id, url, caption, sortOrder, active

  ShopSetting                         key/value or structured singleton
                                      record

  BookingSlotSetting                  slotDuration, dailyStart, dailyEnd,
                                      capacity, blockedDates
  -----------------------------------------------------------------------

# 26. API / Server Contract

  --------------------------------------------------------------------------------
  **Endpoint/Action**              **Method**              **Purpose**
  -------------------------------- ----------------------- -----------------------
  /api/vehicles                    GET                     List active vehicle
                                                           categories

  /api/products?vehicle=sedan      GET                     List products
                                                           compatible with vehicle
                                                           category

  /api/products/\[id\]             GET                     Product detail/mapping

  /api/appointments/availability   GET                     Available dates/slots

  /api/appointments                POST                    Create appointment

  /api/appointments/\[id\]         GET                     Retrieve booking
                                                           details where permitted

  /api/admin/appointments          GET                     Admin appointment list

  /api/admin/appointments/\[id\]   PATCH                   Update status/notes

  /api/admin/products              POST/PATCH/DELETE       Product management

  /api/admin/gallery               POST/PATCH/DELETE       Gallery management

  /api/admin/settings              GET/PATCH               Shop/booking settings
  --------------------------------------------------------------------------------

For internal app mutations, Server Actions are also acceptable. The
exact boundary should be chosen consistently; do not duplicate the same
business logic in both API routes and Server Actions.

# 27. Availability Logic

The availability endpoint must calculate slots from the shop\'s
configured start/end time, slot duration, blocked dates, existing
appointments, and capacity. Booking creation must re-check availability
on the server immediately before insertion to prevent race-condition
double bookings.

Example for 9:00 AM--8:00 PM and 60-minute slots: 9--10, 10--11, 11--12,
12--1, 1--2, 2--3, 3--4, 4--5, 5--6, 6--7, 7--8 = 11 slots.

# 28. Pricing

-   MVP uses estimated prices stored on products.

-   Selected product prices are summed server-side for the booking
    record.

-   Client-side total is for UX only and must not be trusted.

-   Support priceType: fixed, starting_from, estimate.

-   Show a clear disclaimer when price is not final.

-   Future: installation charges, package discounts, tax, coupons, and
    dynamic pricing.

# 29. SEO & Local Marketing

-   Use descriptive page titles and meta descriptions.

-   Create indexable pages for major service/accessory categories where
    useful.

-   Use LocalBusiness/AutoPartsStore structured data only with accurate
    business information.

-   Create sitemap.xml and robots.txt.

-   Optimize image filenames, alt text, dimensions, and formats.

-   Target local search phrases around car accessories, seat covers,
    floor mats, car audio, car lighting, and installation in the shop\'s
    actual service area.

-   Add Google Business Profile link/location where appropriate.

-   Track conversions: customizer start, product selection, PDF
    download, booking start, booking success.

# 30. Performance Requirements

-   Initial public page should remain lightweight.

-   3D scene must be lazy-loaded after the user chooses a vehicle or
    enters the customizer.

-   Use responsive images and modern formats.

-   Avoid loading every product\'s 3D asset at once.

-   Cache read-heavy product/category/vehicle configuration.

-   Use server-side validation and database indexes for appointments and
    slugs.

-   Provide a 2D fallback when WebGL is unavailable or performance is
    poor.

-   Target a smooth interaction experience on mid-range mobile devices
    common in Bangladesh.

# 31. Accessibility & Usability

-   Keyboard-accessible controls.

-   Visible focus states.

-   Proper labels for form fields.

-   Alt text for meaningful images.

-   Do not rely on color alone for selection/status.

-   Provide text labels for 3D controls.

-   Support reduced-motion preferences where animation is used.

-   Clear error messages and recovery actions.

# 32. Validation & Error Handling

-   Validate name, phone, email, date, time, selected products, and
    vehicle category on the server.

-   Reject unavailable slots even if the client UI is stale.

-   Handle email failure without silently losing the booking; booking
    should have a recoverable notification state.

-   Prevent malformed mapping JSON from breaking the entire customizer.

-   If a 3D accessory fails, keep the vehicle scene usable and show a
    non-blocking error.

-   Never expose stack traces or secrets to customers.

# 33. External Asset / Data Requirements Owned by Project Owner

These are manual/operational tasks that must be completed before the
corresponding development feature can be considered production-ready.

  ---------------------------------------------------------------------------
  **Task**                **Owner Input/Requirement** **Output**
  ----------------------- --------------------------- -----------------------
  Collect generic 3D      Download only legally       5 optimized GLB assets
  vehicles                usable assets; record       
                          source/license              

  Prepare Blender files   Optional editable source;   Clean source .blend
                          clean hierarchy and anchors files

  Create vehicle anchor   Name target meshes          Anchor/config JSON
  map                     consistently                

  Collect product images  Original shop/product       Web-ready product image
                          photos preferred            set

  Collect product pricing Current shop                Product catalog
                          pricing/estimated prices    spreadsheet/data

  Create product mapping  Define target anchor +      Mapping JSON per
                          transform/material          product/vehicle

  Shop photography        Exterior/interior/work      Gallery image set
                          photos with permission      

  Shop information        Name, phone, address,       Settings data
                          hours, map URL, email       

  Email configuration     Provider                    Secure environment
                          credentials/domain/sender   variables
                          details                     

  Brand assets            Logo, favicon, preferred    Brand asset pack
                          typography/colors           

  SEO content             Service/category            Page content/metadata
                          descriptions and local area 
  ---------------------------------------------------------------------------

# 34. Asset Naming Convention

Use predictable names. Example: /models/vehicles/sedan-v1.glb,
/models/accessories/seat-cover/seat-cover-black-v1.glb,
/textures/seat-cover/black.webp. Never rely on human-readable product
names as file paths.

# 35. AI Coding Agent Rules for Cursor

-   Treat this document as the source of truth.

-   Implement in phases; do not attempt the entire application in one
    generation.

-   Before changing architecture, explain the conflict with this
    blueprint.

-   Keep business logic in reusable server/lib modules rather than
    inside UI components.

-   Do not hard-code product-to-mesh mappings inside React components.

-   Do not hard-code booking availability in the UI.

-   Use strict TypeScript.

-   Validate all external input with Zod or an equivalent schema.

-   Write migrations for database changes.

-   Create seed data for generic vehicles, categories, and sample
    products.

-   Add tests for booking availability and booking creation.

-   Keep 3D asset loading isolated so the rest of the site works if
    WebGL fails.

-   Do not add unnecessary libraries.

# 36. Development Phases

  -----------------------------------------------------------------------
  **Phase**               **Deliverables**        **Priority**
  ----------------------- ----------------------- -----------------------
  0\. Discovery           Brand, shop info,       P0
                          product list, prices,   
                          photos, legal asset     
                          licenses                

  1\. Foundation          Next.js, TypeScript,    P0
                          styling, DB, env, auth  
                          skeleton                

  2\. Public UI           Homepage, navigation,   P0
                          shop section, gallery,  
                          SEO foundation          

  3\. Vehicle Selector    Generic categories + 3D P0
                          scene loader            

  4\. Customizer          Categories, products,   P0
                          selection state, 3D     
                          mapping                 

  5\. Review/PDF          Configuration summary + P0
                          PDF                     

  6\. Booking             Calendar, 11-hour       P0
                          window, slots,          
                          validation, DB          

  7\. Email               Customer + shop         P0
                          confirmation            

  8\. Admin               Dashboard,              P0
                          appointments, status,   
                          products, gallery,      
                          settings                

  9\. QA/Performance      Mobile, WebGL fallback, P0
                          security,               
                          accessibility, load     
                          testing                 

  10\. Launch             Production deployment,  P0
                          analytics, SEO          
                          verification            

  11\. Growth             Exact vehicle models,   P1/P2
                          multiple shops,         
                          payments, messaging,    
                          inventory               
  -----------------------------------------------------------------------

# 37. MVP Acceptance Checklist

-   Customer can select a generic vehicle category.

-   3D model loads reliably on supported devices.

-   Customer can rotate/inspect the vehicle.

-   Customer can switch exterior/interior where supported.

-   Accessory categories display clearly.

-   Selecting an accessory updates the scene or mapped visual state.

-   Multiple products can be selected.

-   Selected products and estimated total are visible.

-   PDF can be generated/downloaded.

-   Booking calendar blocks unavailable/past dates.

-   Time slots never exceed the 9 AM--8 PM window.

-   A booking cannot be duplicated due to concurrent requests.

-   Confirmation email is sent to customer and shop.

-   Booking contains shop location/map information.

-   Admin can see new booking.

-   Admin can update status to completed.

-   Shop gallery is visible publicly.

-   Admin can manage core product and shop data.

-   Mobile UI is usable.

-   No secrets are exposed in client-side code.

# 38. Testing Plan

  -----------------------------------------------------------------------
  **Area**                            **Minimum Tests**
  ----------------------------------- -----------------------------------
  Unit                                Pricing, slot generation,
                                      compatibility, mapping validation

  Integration                         Appointment creation, availability
                                      race condition, email trigger

  E2E                                 Select vehicle → select products →
                                      review → book → success

  Admin E2E                           Login → appointment → status
                                      completed

  3D                                  Scene loading, camera controls,
                                      accessory placement, fallback

  Responsive                          Common mobile/tablet/desktop widths

  Security                            Unauthorized admin access,
                                      validation, rate limits

  Performance                         Initial load and 3D load on
                                      mid-range mobile
  -----------------------------------------------------------------------

# 39. Deployment

-   Deploy the Next.js application to a Node-compatible production
    environment.

-   Use managed PostgreSQL or a reliable PostgreSQL host.

-   Store large 3D assets and gallery images on object storage/CDN if
    the hosting filesystem is unsuitable.

-   Configure production environment variables securely.

-   Run database migrations during deployment.

-   Use HTTPS.

-   Configure email sender/domain and verify DNS records as required by
    the provider.

-   Enable backups for the production database.

-   Keep a staging environment if practical.

# 40. Environment Variables (Conceptual)

DATABASE_URL=\
AUTH_SECRET=\
ADMIN_EMAIL=\
EMAIL_FROM=\
EMAIL_PROVIDER_API_KEY=\
SHOP_EMAIL=\
NEXT_PUBLIC_SITE_URL=\
NEXT_PUBLIC_MAP_URL=\
STORAGE_BUCKET=\
STORAGE_REGION=\
STORAGE_ACCESS_KEY=\
STORAGE_SECRET_KEY=

Exact variables depend on the selected database, authentication, email,
and storage providers.

# 41. Future Roadmap

-   Exact vehicle make/model/year selection.

-   Vehicle-specific fitment rules.

-   More detailed interior/exterior 3D models.

-   User accounts and saved configurations.

-   Multiple garages and location selection.

-   Online deposits/payments.

-   Inventory and stock availability.

-   Coupons/packages.

-   WhatsApp/SMS reminders.

-   Staff assignment and workload management.

-   AI accessory recommendations.

-   Customer before/after gallery.

-   Analytics dashboard and conversion funnel.

-   Dealer/partner portal.

# 42. Important Product/Legal Guardrails

-   Generic 3D visualization is an approximation. Clearly communicate
    that exact fitment is confirmed by the shop.

-   Every third-party 3D asset must have a documented license compatible
    with the intended commercial use.

-   Do not redistribute a model if its license prohibits redistribution.

-   Product photos and shop photos should be owned, licensed, or used
    with permission.

-   Customer contact information should be collected only for
    booking/service purposes and protected appropriately.

# 43. Recommended MVP UI Copy

  -----------------------------------------------------------------------
  **Screen**                          **Primary Copy**
  ----------------------------------- -----------------------------------
  Hero                                Customize Your Car Before You Visit

  Vehicle Step                        Choose Your Car Type

  Accessory Step                      Choose What You Want to Add

  Preview                             See Your Setup

  Review                              Review Your Custom Setup

  Booking CTA                         Book Installation

  Booking                             Choose a Date & Time

  Success                             Your Installation Appointment Is
                                      Confirmed

  Generic Model Notice                This is a representative visual
                                      preview. Final fitment is confirmed
                                      by our shop.
  -----------------------------------------------------------------------

# 44. Final Build Order

22. Collect shop data, product catalog, images, and legally usable
    generic 3D assets.

23. Create the Next.js project and database.

24. Implement public shell and shop information.

25. Implement generic vehicle catalog and GLB loader.

26. Standardize vehicle anchor naming and mapping configuration.

27. Implement product catalog and accessory selection.

28. Implement 3D mapping engine.

29. Implement review summary and estimated pricing.

30. Implement PDF export.

31. Implement booking availability and appointment creation.

32. Implement confirmation emails.

33. Implement protected admin panel.

34. Populate real shop/product/gallery data.

35. Run mobile, performance, accessibility, security, and E2E tests.

36. Deploy and verify production booking flow.

# 45. Cursor AI First Prompt

You are implementing the Car Accessories Visualizer & Appointment
Platform according to this PRD. Treat the document as the source of
truth. The application must be a single Next.js full-stack project using
the App Router and TypeScript; do not create a separate Express/Nest
backend. Build the project phase-by-phase. Start with Phase 1 only:
foundation, database schema/migrations, environment validation, basic UI
system, and protected admin authentication skeleton. Do not implement
later phases yet. Before coding, inspect the repository, identify
existing code that can be reused, and produce a concise implementation
plan. Then implement the phase, run type checking/lint/tests where
available, and report changed files, commands run, and any remaining
setup required from the project owner.

# 46. Project Owner Master Checklist

-   Choose final product/project brand name and domain.

-   Provide logo/favicon/brand preferences.

-   Provide shop name, address, phone, email, opening hours, and map
    URL.

-   Provide shop gallery photos.

-   Provide product catalog with category, name, image, estimated price,
    and description.

-   Provide original/authorized product images.

-   Research and document licenses for every 3D asset.

-   Download and optimize generic Sedan/SUV/MPV/Large SUV/Pickup assets.

-   Prepare/approve Blender source files if used.

-   Define anchor names for each vehicle.

-   Prepare accessory mapping configurations.

-   Choose production database/email/storage providers.

-   Create production environment variables securely.

-   Test the entire booking flow with real email addresses before
    launch.

-   Review legal/disclaimer text and fitment language.

-   Launch local SEO/marketing campaigns after conversion flow is
    stable.

# 47. Definition of Done

The MVP is considered complete when a real customer can enter the public
site, understand what to do without a manual, choose a generic vehicle,
visually configure accessories, review the setup and estimate,
optionally download a PDF, select an available appointment date/time
within the 9 AM--8 PM window, submit contact details, receive a
confirmation email, see the shop location/map, and the shop
administrator can securely view and complete the booking from /admin.
