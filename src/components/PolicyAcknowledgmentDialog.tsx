import { memo, useState, useRef, useCallback } from "react";
import { Camera, MapPin, Check, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/lib/logger";

export interface AcknowledgmentRecordInput {
  photoUrl: string;
  latitude: number;
  longitude: number;
  locationAddress?: string;
  deviceName: string;
}

export interface AcknowledgmentInsertResult {
  error: { message: string } | null;
  /** Politicas vigentes que o aceite passou a cobrir. */
  policyIds: string[];
}

/**
 * Grava o aceite e vincula todas as politicas vigentes no momento da assinatura.
 *
 * Se a coluna policy_id ainda nao existir no banco (migration pendente ou
 * ambiente sem ela), o insert sem a coluna e tentado antes de desistir: o
 * aceite nunca pode falhar por causa de schema antigo.
 */
export async function insertAcknowledgment(
  userId: string,
  employeeName: string,
  input: AcknowledgmentRecordInput
): Promise<AcknowledgmentInsertResult> {
  const baseRecord = {
    employee_name: employeeName,
    user_id: userId,
    photo_url: input.photoUrl,
    latitude: input.latitude,
    longitude: input.longitude,
    location_address: input.locationAddress,
    device_name: input.deviceName,
    policy_version: "1.0",
  };

  const { data: activePolicies, error: policiesError } = await supabase
    .from("security_policies")
    .select("id")
    .eq("enabled", true);

  if (policiesError) return { error: policiesError, policyIds: [] };

  const policyIds = (activePolicies ?? []).map((policy) => (policy as { id: string }).id);

  if (policyIds.length === 0) {
    const { error: fallbackError } = await supabase
      .from("policy_acknowledgments")
      .insert(baseRecord);
    return { error: fallbackError, policyIds: [] };
  }

  const rows = policyIds.map((policyId) => ({ ...baseRecord, policy_id: policyId }));
  const { error: withPolicyError } = await supabase.from("policy_acknowledgments").insert(rows);

  if (!withPolicyError) return { error: null, policyIds };

  // 42703 / PGRST204: coluna policy_id ausente no banco. Grava sem ela para
  // nao perder o aceite do funcionario.
  const isMissingColumn =
    withPolicyError.code === "42703" ||
    withPolicyError.code === "PGRST204" ||
    /policy_id/.test(withPolicyError.message ?? "");

  if (!isMissingColumn) return { error: withPolicyError, policyIds: [] };

  const { error: fallbackError } = await supabase.from("policy_acknowledgments").insert(baseRecord);
  return { error: fallbackError, policyIds: [] };
}

interface PolicyAcknowledgmentDialogProps {
  employeeName: string;
  onAcknowledged?: () => void;
}

function PolicyAcknowledgmentDialogBase({
  employeeName,
  onAcknowledged,
}: PolicyAcknowledgmentDialogProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"intro" | "camera" | "confirm">("intro");
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(
    null
  );
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      logger.error("Camera error:", error);
      setCameraError("Não foi possível acessar a câmera. Verifique as permissões.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      setPhotoData(dataUrl);
      stopCamera();
      setStep("confirm");
    }
  }, [stopCamera]);

  const getLocation = useCallback(async () => {
    setIsLoadingLocation(true);
    setLocationError(null);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const { latitude, longitude } = position.coords;

      // Try to get address from coordinates using a free geocoding service
      let address = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
          { headers: { "Accept-Language": "pt-BR" } }
        );
        const data = await response.json();
        if (data.display_name) {
          address = data.display_name;
        }
      } catch (e) {
        logger.warn("Geocoding failed, using coordinates:", e);
      }

      setLocation({ lat: latitude, lng: longitude, address });
    } catch (error) {
      logger.error("Location error:", error);
      setLocationError("Não foi possível obter a localização. Verifique as permissões.");
    } finally {
      setIsLoadingLocation(false);
    }
  }, []);

  const handleStartProcess = useCallback(() => {
    setStep("camera");
    startCamera();
    getLocation();
  }, [startCamera, getLocation]);

  const handleRetakePhoto = useCallback(() => {
    setPhotoData(null);
    setStep("camera");
    startCamera();
  }, [startCamera]);

  const handleSubmit = async () => {
    if (!photoData || !location) {
      toast({
        title: "Dados incompletos",
        description: "É necessário foto e localização para confirmar.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert base64 to blob
      const response = await fetch(photoData);
      const blob = await response.blob();

      // Upload photo to storage
      // A policy de storage exige que o arquivo fique em "<auth.uid()>/<arquivo>".
      if (!user?.id) {
        throw new Error("Sessão sem usuário para registrar o aceite");
      }
      const fileName = `${user.id}/${employeeName.replace(/\s+/g, "-")}-${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("acknowledgment-photos")
        .upload(fileName, blob, { contentType: "image/jpeg" });

      if (uploadError) throw uploadError;

      // O bucket e privado: getPublicUrl devolveria uma URL que nao abre.
      // A policy de SELECT exige a pasta do proprio usuario, entao a URL
      // assinada de 1 ano e a unica forma de a foto continuar legivel.
      const { data: urlData, error: urlError } = await supabase.storage
        .from("acknowledgment-photos")
        .createSignedUrl(fileName, 60 * 60 * 24 * 365);

      if (urlError) throw urlError;

      // user_id liga o aceite ao funcionario (a RPC do gate le por ele) e a
      // policy de INSERT exige user_id = auth.uid() quando ha sessao.
      //
      // policy_id diz QUAL politica foi assinada. Sem ele o relatorio nao
      // consegue listar quem assinou cada politica, e uma politica nova
      // entraria como ja coberta pelo aceite antigo.
      const inserted = await insertAcknowledgment(user.id, employeeName, {
        photoUrl: urlData.signedUrl,
        latitude: location.lat,
        longitude: location.lng,
        locationAddress: location.address,
        deviceName: navigator.userAgent.substring(0, 100),
      });

      if (inserted.error) throw inserted.error;

      toast({
        title: "Políticas aceitas",
        description: "Sua confirmação foi registrada com sucesso.",
      });

      setOpen(false);
      onAcknowledged?.();

      // Reset state
      setStep("intro");
      setPhotoData(null);
      setLocation(null);
    } catch (error) {
      logger.error("Submit error:", error);
      toast({
        title: "Erro ao registrar",
        description: "Não foi possível salvar a confirmação. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      stopCamera();
      setStep("intro");
      setPhotoData(null);
      setLocation(null);
      setCameraError(null);
      setLocationError(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="default" className="gap-2">
          <Check className="h-4 w-4" />
          Aceitar Políticas
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirmação de Políticas</DialogTitle>
          <DialogDescription>
            {step === "intro" &&
              "Para confirmar que você leu e aceita as políticas de monitoramento, precisamos capturar sua foto e localização."}
            {step === "camera" && "Posicione seu rosto na câmera e clique para capturar."}
            {step === "confirm" && "Verifique os dados e confirme a aceitação."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === "intro" && (
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="flex gap-6">
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-primary/10 rounded-full p-3">
                    <Camera className="text-primary h-6 w-6" />
                  </div>
                  <span className="text-muted-foreground text-sm">Foto</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-primary/10 rounded-full p-3">
                    <MapPin className="text-primary h-6 w-6" />
                  </div>
                  <span className="text-muted-foreground text-sm">Localização</span>
                </div>
              </div>
              <p className="text-muted-foreground max-w-xs text-center text-sm">
                Esses dados são necessários para validar sua identidade e local de aceite das
                políticas.
              </p>
            </div>
          )}

          {step === "camera" && (
            <div className="space-y-4">
              <div className="bg-muted relative aspect-video overflow-hidden rounded-lg">
                {cameraError ? (
                  <div className="text-destructive absolute inset-0 flex flex-col items-center justify-center gap-2">
                    <AlertCircle className="h-8 w-8" />
                    <p className="px-4 text-center text-sm">{cameraError}</p>
                    <Button variant="outline" size="sm" onClick={startCamera}>
                      Tentar novamente
                    </Button>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4" />
                {isLoadingLocation ? (
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Obtendo localização...
                  </span>
                ) : locationError ? (
                  <div className="space-y-2">
                    <p className="text-destructive">{locationError}</p>
                    <p className="text-muted-foreground text-xs">
                      Libere a localização no navegador e tente de novo.
                    </p>
                    <Button variant="outline" size="sm" className="h-9 gap-1" onClick={getLocation}>
                      <RefreshCw className="h-4 w-4" />
                      Tentar de novo
                    </Button>
                  </div>
                ) : location ? (
                  <span className="text-muted-foreground truncate">{location.address}</span>
                ) : null}
              </div>
            </div>
          )}

          {step === "confirm" && photoData && (
            <div className="space-y-4">
              <div className="bg-muted relative aspect-video overflow-hidden rounded-lg">
                <img src={photoData} alt="Foto capturada" className="h-full w-full object-cover" />
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute right-2 bottom-2 gap-1"
                  onClick={handleRetakePhoto}
                >
                  <RefreshCw className="h-3 w-3" />
                  Refazer
                </Button>
              </div>

              {location && (
                <div className="bg-muted flex items-start gap-2 rounded-lg p-3 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="text-muted-foreground">{location.address}</span>
                </div>
              )}

              <p className="text-muted-foreground text-sm">
                <strong>Funcionário:</strong> {employeeName}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          {step === "intro" && (
            <Button onClick={handleStartProcess} className="w-full gap-2">
              <Camera className="h-4 w-4" />
              Iniciar Captura
            </Button>
          )}

          {step === "camera" && !cameraError && (
            <Button onClick={capturePhoto} className="w-full gap-2" disabled={!location}>
              <Camera className="h-4 w-4" />
              {location ? "Capturar Foto" : "Aguardando localização…"}
            </Button>
          )}

          {step === "confirm" && (
            <Button
              onClick={handleSubmit}
              className="w-full gap-2"
              disabled={isSubmitting || !photoData || !location}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Confirmar Aceitação
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Memo wrappers
export const PolicyAcknowledgmentDialog = memo(PolicyAcknowledgmentDialogBase);
