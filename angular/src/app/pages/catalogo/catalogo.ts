import { Component, OnInit, DestroyRef, inject, ChangeDetectorRef } from '@angular/core';
import { interval, merge } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-catalogo',
  standalone: false,
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);
  
  products: any[] = [];
  cartQuantity = 0;
  message = '';
  loading = true;
  error = '';
  // Se conservan propiedades del diálogo del catálogo por compatibilidad con la vista.
  stockModalOpen = false;
  stockModalTitle = 'Límite de compra';
  stockModalMessage = '';
  stockAvailable: number | null = null;
  private loaded = false;
  readonly stories = [
    { image: 'assets/bubblecookies/cookies/bubble-choco.png', title: 'Más que galletas, horneamos recuerdos.', first: 'BubbleCookies nació de una idea sencilla: los mejores momentos se comparten. Por eso, elegimos cada ingrediente con cuidado y preparamos cada lote a mano, como en casa.', second: 'Una pausa, un regalo o un “pensé en ti”. Siempre hay una buena razón para compartir algo dulce.', sign: 'Con amor, BubbleCookies' },
    { image: 'assets/bubblecookies/cookies/double-fresa.png', title: 'Un detalle dulce dice mucho.', first: 'Cada galleta se prepara con paciencia y buenos ingredientes, para acompañar esos momentos que quieres guardar.', second: 'Hechas para regalar, compartir y disfrutar sin prisa.', sign: 'Con cariño, BubbleCookies' },
    { image: 'assets/bubblecookies/cookies/lemon-glass.png', title: 'Pequeñas galletas. Grandes momentos.', first: 'Nos inspiran las recetas de casa, los sabores frescos y la alegría de compartir algo recién horneado.', second: 'Gracias por hacerle un espacio a BubbleCookies en tu mesa.', sign: 'Siempre recién horneadas' }
  ];
  storyIndex = 0;

  constructor(private api: ApiService) {}

  previousStory() { this.storyIndex = (this.storyIndex + this.stories.length - 1) % this.stories.length; }
  nextStory() { this.storyIndex = (this.storyIndex + 1) % this.stories.length; }
  cookieColor(index: number) { return ['#d8eaf8', '#f6e5ef', '#f2e1dc', '#f0edda', '#e7f1e8'][index % 5]; }
  validColor(value: string) { return /^#[0-9a-fA-F]{6}$/.test(String(value || '')); }
  productImage(image: string | null | undefined): string {
    const path = String(image || '').trim();
    if (!path) return 'assets/bubblecookies/cookies/bubble-choco.png';
    if (/^https?:\/\//i.test(path)) return path;
    return path.replace(/^\/+/, '');
  }
  imagenError(event: Event) { const img = event.target as HTMLImageElement; img.onerror = null; img.src = 'assets/bubblecookies/cookies/bubble-choco.png'; }

  ngOnInit() {
    this.api.cartState$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(cart => {
      this.cartQuantity = Number(cart?.cantidad_total || 0);
      this.cdr.detectChanges();
    });
    this.api.getCart().subscribe();
    this.load();
    merge(interval(5000), this.api.dataChanged)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load());
  }

  load() {
    if (!this.loaded) this.loading = true;
    this.api.products().subscribe({
      next: r => {
        this.products = Array.isArray(r?.productos) ? r.productos : [];
        this.loaded = true;
        this.loading = false;
        this.error = '';
        this.cdr.detectChanges(); // Fuerza a Angular a pintar los productos al instante
      },
      error: e => {
        this.loading = false;
        // Conserva los productos ya visibles y no muestra error si ya cargó antes
        if (!this.loaded) {
          this.products = [];
          this.error = e.error?.mensaje || 'No fue posible cargar el catálogo. Comprueba que Flask esté activo.';
        }
        this.cdr.detectChanges();
      }
    });
  }

  add(id: number) {
    if (this.cartQuantity >= 100) {
      this.message = 'El pedido admite hasta 100 galletas en total.';
      return;
    }
    const product = this.products.find(p => Number(p.id_producto) === Number(id));
    if (!product) return;

    this.api.addCart(id).subscribe({
      next: r => {
        this.message = r.mensaje || 'Producto agregado.';
        this.cdr.detectChanges();
      },
      error: e => {
        this.message = e.error?.mensaje || 'No fue posible agregar el producto.';
        this.cdr.detectChanges();
      }
    });
  }

  closeStockModal() {
    this.stockModalOpen = false;
    this.stockModalMessage = '';
  }
}
