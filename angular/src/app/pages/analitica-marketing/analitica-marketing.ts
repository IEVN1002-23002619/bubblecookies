
import { Component, DestroyRef, inject } from '@angular/core';
import { interval, merge } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-analitica-marketing',
  standalone: false,
  templateUrl: './analitica-marketing.html',
  styleUrl: './analitica-marketing.css'
})
export class AnaliticaMarketing {

  private destroyRef = inject(DestroyRef);

  stats: any = {};
  campaigns: any[] = [];
  showForm = false;
  showMetricForm = false;
  selectedCampaign: any = null;
  message = '';
  loadError = '';
  metricForm: any = this.newMetricForm();

  form: any = {
    nombre: '',
    canal: 'Google Ads',
    fecha_inicio: '',
    fecha_fin: '',
    presupuesto: 0,
    estado: 'activa'
  };

  constructor(private api: ApiService) {
    merge(interval(5000), this.api.dataChanged)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load());

    this.load();
  }

  private newMetricForm() {
    const today = new Date();
    const fecha = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);

    return {
      fecha,
      alcance: 0,
      impresiones: 0,
      interacciones: 0,
      clics: 0,
      conversiones: 0,
      inversion: 0,
      ingresos_atribuidos: 0
    };
  }

  load() {
    this.api.get('marketing').subscribe({
      next: r => {
        this.loadError = '';
        this.stats = r.stats || {};
        this.campaigns = r.campanias || [];
      },
      error: e => {
        this.loadError = e.status === 401
          ? 'Tu sesión terminó o no tienes acceso a Marketing. Inicia sesión de nuevo con una cuenta autorizada.'
          : 'No se pudieron cargar las campañas. Revisa que Flask y MySQL estén activos e inténtalo otra vez.';
      }
    });
  }

  nuevo() {
    this.showMetricForm = false;
    this.selectedCampaign = null;
    this.message = '';
    this.form = {
      nombre: '',
      canal: 'Google Ads',
      fecha_inicio: '',
      fecha_fin: '',
      presupuesto: 0,
      estado: 'activa'
    };

    this.showForm = true;
  }

  editar(c: any) {
    this.showMetricForm = false;
    this.selectedCampaign = null;
    this.message = '';
    this.form = {
      ...c,
      fecha_inicio: c.fecha_inicio?.substring(0, 10) || '',
      fecha_fin: c.fecha_fin?.substring(0, 10) || ''
    };

    this.showForm = true;
  }

  registrarMetricas(c: any) {
    this.showForm = false;
    this.selectedCampaign = c;
    this.metricForm = this.newMetricForm();
    this.message = '';
    this.showMetricForm = true;
  }

  guardarMetricas() {
    if (!this.selectedCampaign) return;

    const inversion = Number(this.metricForm.inversion) || 0;
    const ingresos = Number(this.metricForm.ingresos_atribuidos) || 0;
    const clics = Number(this.metricForm.clics) || 0;
    const conversiones = Number(this.metricForm.conversiones) || 0;
    const data = {
      ...this.metricForm,
      id_campania: this.selectedCampaign.id_campania,
      tasa_conversion: clics ? conversiones * 100 / clics : 0,
      roas: inversion ? ingresos / inversion : 0
    };

    this.api.post('metricas-marketing', data).subscribe({
      next: r => {
        this.message = r.mensaje || 'Métricas guardadas.';
        this.showMetricForm = false;
        this.selectedCampaign = null;
        this.load();
      },
      error: e => {
        this.message = e.error?.mensaje || 'No fue posible guardar las métricas.';
      }
    });
  }

  eliminar(c: any) {
    if (!confirm('¿Eliminar esta campaña? Si tiene métricas históricas se conservará como registro finalizado.')) return;

    this.api.delete('campanias', c.id_campania)
      .subscribe({
        next: r => {
          this.message = r.mensaje;
          this.load();
        },
        error: e => {
          this.message = e.error?.mensaje || 'No se pudo eliminar la campaña.';
        }
      });
  }

  guardar() {
    const req = this.form.id_campania
      ? this.api.put('campanias', this.form.id_campania, this.form)
      : this.api.post('campanias', this.form);

    req.subscribe({
      next: r => {
        this.message = r.mensaje || 'Campaña guardada.';
        this.showForm = false;
        this.load();
      },
      error: e => {
        this.message = e.error?.mensaje || 'No fue posible guardar la campaña.';
      }
    });
  }

}
