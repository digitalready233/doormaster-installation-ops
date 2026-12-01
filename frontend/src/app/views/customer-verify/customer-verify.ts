import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SignaturePad } from '../../components/signature-pad/signature-pad';

interface PublicDoorSpec {
  doorModel: string;
  doorCategory?: string;
  quantity: number;
  dimensions?: string;
  finish?: string;
}

interface PublicInstallPhoto {
  id: string;
  type: 'before' | 'after' | string;
  url: string;
  mediaType?: 'image' | 'video';
  caption?: string;
  timestamp?: string;
}

interface PublicCustomerSignoff {
  clientName: string;
  rating: number;
  feedback: string;
  signatureDataUrl: string;
  signedAt: string;
}

interface PublicVerificationJob {
  id: string;
  jobNumber: string;
  doorModel: string;
  doorCategory?: string;
  doorDimensions?: string;
  finish?: string;
  lockModel?: string;
  doors: PublicDoorSpec[];
  clientName: string;
  clientPhone?: string;
  siteAddress: string;
  shopBranch?: string;
  assignedInstallerName: string;
  scheduledTime?: string;
  status: string;
  checklistCompleted: number;
  checklistTotal: number;
  photos: PublicInstallPhoto[];
  customerSignoff: PublicCustomerSignoff | null;
}

@Component({
  selector: 'app-customer-verify',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, SignaturePad],
  template: `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-6 px-4 sm:py-10 sm:px-6">
      <div class="max-w-3xl mx-auto space-y-6">
        <!-- Brand & Security Header -->
        <header class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-5 py-4 shadow-xs flex flex-wrap items-center justify-between gap-3 print:shadow-none">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <mat-icon class="!text-xl">door_front</mat-icon>
            </div>
            <div>
              <h1 class="text-base font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                DoorMaster Installation Verification
              </h1>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">
                Customer Verification Archival Certificate Portal
              </p>
            </div>
          </div>

          <div class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
            <mat-icon class="!text-sm !w-3.5 !h-3.5 leading-none">lock</mat-icon>
            <span>Secured Route</span>
          </div>
        </header>

        <!-- Loading State -->
        @if (loading()) {
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3 shadow-xs">
            <div class="w-10 h-10 mx-auto rounded-full border-2 border-slate-200 border-t-slate-900 dark:border-slate-700 dark:border-t-emerald-400 animate-spin"></div>
            <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">Verifying secured installation link...</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Validating cryptographic task signature with DoorMaster servers.</p>
          </div>
        }

        <!-- Error / Unauthorized State -->
        @else if (errorMessage()) {
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/60 p-8 text-center space-y-3 shadow-xs">
            <div class="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200/80 dark:border-rose-800">
              <mat-icon class="!text-2xl">gpp_bad</mat-icon>
            </div>
            <h2 class="text-base font-bold text-slate-900 dark:text-white">Verification Link Unavailable</h2>
            <p class="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              {{ errorMessage() }}
            </p>
            <p class="text-[11px] text-slate-400 dark:text-slate-500 pt-2">
              Please open the exact secured link sent to your phone via DoorMaster SMS or contact DoorMaster Operations for assistance.
            </p>
          </div>
        }

        <!-- Verified Job Content -->
        @else if (job(); as j) {
          <!-- Task Overview Card -->
          <section class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs print:shadow-none">
            <div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Task Reference · {{ j.jobNumber || j.id }}
                </span>
                <h2 class="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {{ j.doorModel }}
                </h2>
                @if (j.siteAddress) {
                  <p class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                    <mat-icon class="!text-sm !w-3.5 !h-3.5 text-slate-400">location_on</mat-icon>
                    <span>{{ j.siteAddress }}</span>
                  </p>
                }
              </div>

              <span
                class="text-[11px] font-bold px-2.5 py-1 rounded-full border"
                [class.bg-emerald-50]="!!j.customerSignoff"
                [class.text-emerald-700]="!!j.customerSignoff"
                [class.border-emerald-200]="!!j.customerSignoff"
                [class.bg-amber-50]="!j.customerSignoff"
                [class.text-amber-700]="!j.customerSignoff"
                [class.border-amber-200]="!j.customerSignoff"
              >
                {{ j.customerSignoff ? 'Customer Verified & Archived' : 'Awaiting Your Remark & Sign-Off' }}
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div class="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200/70 dark:border-slate-800">
                <span class="text-[10px] uppercase font-semibold text-slate-400 block">Client</span>
                <p class="font-bold text-slate-900 dark:text-white mt-0.5 truncate">{{ j.clientName }}</p>
              </div>
              <div class="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200/70 dark:border-slate-800">
                <span class="text-[10px] uppercase font-semibold text-slate-400 block">Installed By</span>
                <p class="font-bold text-slate-900 dark:text-white mt-0.5 truncate">{{ j.assignedInstallerName }}</p>
              </div>
              <div class="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200/70 dark:border-slate-800">
                <span class="text-[10px] uppercase font-semibold text-slate-400 block">Quality Checklist</span>
                <p class="font-bold text-slate-900 dark:text-white mt-0.5">
                  {{ j.checklistTotal > 0 ? (j.checklistCompleted + ' / ' + j.checklistTotal + ' Verified') : 'Installation Completed' }}
                </p>
              </div>
            </div>

            @if (j.doors.length > 0) {
              <div class="space-y-1.5">
                <span class="text-[10px] uppercase font-semibold text-slate-400 tracking-wider block">Installed Doors</span>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  @for (d of j.doors; track $index) {
                    <div class="text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <p class="font-semibold text-slate-800 dark:text-slate-100 truncate">{{ d.doorModel }}</p>
                        @if (d.dimensions || d.finish) {
                          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {{ formatDoorMeta(d) }}
                          </p>
                        }
                      </div>
                      <span class="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
                        ×{{ d.quantity }}
                      </span>
                    </div>
                  }
                </div>
              </div>
            }

            @if (j.photos.length > 0) {
              <div class="space-y-1.5 print:hidden">
                <span class="text-[10px] uppercase font-semibold text-slate-400 tracking-wider block">
                  Installation Media Proof ({{ j.photos.length }})
                </span>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  @for (media of j.photos; track media.id || $index) {
                    <div class="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 relative">
                      @if (isVideoMedia(media)) {
                        <video [src]="media.url" controls playsinline class="w-full h-24 object-cover bg-black"></video>
                      } @else {
                        <img [src]="media.url" [alt]="media.caption || media.type" class="w-full h-24 object-cover" />
                      }
                      <span class="absolute top-1.5 left-1.5 text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-900/75 text-white">
                        {{ media.type }}
                      </span>
                    </div>
                  }
                </div>
              </div>
            }
          </section>

          <!-- Submit Error Banner -->
          @if (submitError()) {
            <div class="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <mat-icon class="!text-base text-rose-600">error_outline</mat-icon>
              <span>{{ submitError() }}</span>
            </div>
          }

          <!-- ARCHIVAL CERTIFICATE VIEW (when signed) -->
          @if (j.customerSignoff; as cert) {
            <section class="bg-emerald-50/70 dark:bg-emerald-950/35 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 p-6 space-y-5 shadow-xs print:border-emerald-600 print:bg-white">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-200/80 dark:border-emerald-800/80">
                <div class="flex items-center gap-2.5">
                  <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <mat-icon>verified</mat-icon>
                  </div>
                  <div>
                    <h3 class="text-base font-extrabold text-emerald-950 dark:text-emerald-200">
                      Customer Verification Archival Certificate
                    </h3>
                    <p class="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      Certificate ID: CERT-{{ j.id }} · {{ j.shopBranch || 'DoorMaster Ghana' }}
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <span class="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-mono border border-emerald-200 dark:border-emerald-800">
                    Legally Signed
                  </span>
                  <button
                    type="button"
                    (click)="printCertificate()"
                    class="print:hidden px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <mat-icon class="!text-sm !w-3.5 !h-3.5">print</mat-icon>
                    <span>Print / Save</span>
                  </button>
                </div>
              </div>

              @if (justSubmitted()) {
                <div class="p-3 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 print:hidden">
                  <mat-icon class="!text-base text-emerald-600">check_circle</mat-icon>
                  <span>Thank you! Your remark and digital signature have been permanently archived with DoorMaster Operations.</span>
                </div>
              }

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div class="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/60 space-y-2.5">
                  <div class="flex justify-between gap-2">
                    <span class="text-slate-500 dark:text-slate-400">Signee Name</span>
                    <strong class="text-slate-900 dark:text-white text-right">{{ cert.clientName }}</strong>
                  </div>
                  <div class="flex justify-between gap-2">
                    <span class="text-slate-500 dark:text-slate-400">Workmanship Rating</span>
                    <strong class="text-amber-600 dark:text-amber-400 font-semibold">
                      {{ cert.rating }}.0 / 5.0 ★
                    </strong>
                  </div>
                  <div class="flex justify-between gap-2">
                    <span class="text-slate-500 dark:text-slate-400">Signed Timestamp</span>
                    <span class="font-mono text-slate-700 dark:text-slate-300 text-right">{{ formatTimestamp(cert.signedAt) }}</span>
                  </div>
                  <div class="flex justify-between gap-2">
                    <span class="text-slate-500 dark:text-slate-400">Installer</span>
                    <span class="font-semibold text-slate-700 dark:text-slate-300 text-right">{{ j.assignedInstallerName }}</span>
                  </div>
                  <div class="pt-2.5 border-t border-slate-100 dark:border-slate-800">
                    <span class="text-[10px] text-slate-400 dark:text-slate-500 block uppercase font-semibold tracking-wider">Client Remarks</span>
                    <p class="text-slate-700 dark:text-slate-300 italic mt-1 leading-relaxed">"{{ cert.feedback }}"</p>
                  </div>
                </div>

                <div class="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/60 flex flex-col items-center justify-center">
                  <span class="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono mb-2">Customer Digital Signature</span>
                  <div class="h-28 w-full flex items-center justify-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-2">
                    <img
                      [src]="cert.signatureDataUrl"
                      alt="Customer Signature"
                      class="max-h-24 max-w-full object-contain bg-white rounded p-1"
                    />
                  </div>
                  <span class="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-2 text-center">
                    Verified via DoorMaster Secured Customer Verification Link
                  </span>
                </div>
              </div>
            </section>
          } @else {
            <!-- CUSTOMER REMARK & SIGNATURE FORM -->
            <section class="space-y-3">
              <div class="p-3.5 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200/80 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2.5">
                <mat-icon class="!text-base text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">info</mat-icon>
                <span>
                  Your installer has marked this task finished. Please rate the workmanship, share your remarks on the installation, and sign below to generate your <strong>Customer Verification Archival Certificate</strong>.
                </span>
              </div>

              <div class="relative">
                @if (submitting()) {
                  <div class="absolute inset-0 z-10 bg-white/75 dark:bg-slate-950/75 backdrop-blur-[1px] rounded-xl flex items-center justify-center">
                    <div class="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-md">
                      <div class="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                      <span>Archiving your verification certificate...</span>
                    </div>
                  </div>
                }

                <app-signature-pad
                  [initialClientName]="j.clientName"
                  (signoffCompleted)="handleSignoffSubmitted($event)"
                />
              </div>
            </section>
          }
        }

        <footer class="text-center text-[11px] text-slate-400 dark:text-slate-500 pt-2 print:hidden">
          DoorMaster Architectural Door Installation Operations · Cryptographically Secured Verification Link
        </footer>
      </div>
    </div>
  `
})
export class CustomerVerifyView implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly justSubmitted = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);
  readonly job = signal<PublicVerificationJob | null>(null);

  private jobId = '';
  private token = '';

  readonly hasSignoff = computed(() => Boolean(this.job()?.customerSignoff));

  ngOnInit(): void {
    this.jobId = this.route.snapshot.paramMap.get('jobId') || '';
    this.token = this.route.snapshot.paramMap.get('token') || '';

    if (!this.jobId || !this.token) {
      this.loading.set(false);
      this.errorMessage.set('Missing task reference or security token in this verification link.');
      return;
    }

    void this.loadVerificationJob();
  }

  private async loadVerificationJob(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const res = await fetch(
        `/api/public/verify-install/${encodeURIComponent(this.jobId)}/${encodeURIComponent(this.token)}`,
        { headers: { Accept: 'application/json' } }
      );
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success || !data?.job) {
        this.errorMessage.set(
          data?.message || 'This secured verification link is invalid, expired, or unauthorized.'
        );
        return;
      }

      this.job.set(data.job as PublicVerificationJob);
    } catch {
      this.errorMessage.set('Unable to reach the DoorMaster verification server. Please check your connection and try again.');
    } finally {
      this.loading.set(false);
    }
  }

  async handleSignoffSubmitted(payload: {
    clientName: string;
    signatureDataUrl: string;
    rating: number;
    feedback: string;
    signedAt: string;
  }): Promise<void> {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.submitError.set(null);

    try {
      const res = await fetch(
        `/api/public/verify-install/${encodeURIComponent(this.jobId)}/${encodeURIComponent(this.token)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        }
      );
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        this.submitError.set(data?.message || 'Could not submit your verification. Please try again.');
        return;
      }

      if (data.job) {
        this.job.set(data.job as PublicVerificationJob);
      } else if (data.customerSignoff) {
        this.job.update(curr => (curr ? { ...curr, customerSignoff: data.customerSignoff, status: 'completed' } : curr));
      }
      this.justSubmitted.set(true);
    } catch {
      this.submitError.set('Network error while saving your verification certificate. Please retry.');
    } finally {
      this.submitting.set(false);
    }
  }

  isVideoMedia(media: PublicInstallPhoto): boolean {
    if (media.mediaType === 'video') return true;
    const url = (media.url || '').toLowerCase();
    return url.startsWith('data:video/') || /\.(mp4|webm|ogg|mov|m4v)(\?|$)/.test(url);
  }

  formatDoorMeta(door: PublicDoorSpec): string {
    return [door.dimensions, door.finish].filter(Boolean).join(' · ');
  }

  formatTimestamp(iso: string): string {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  printCertificate(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}
