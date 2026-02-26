import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import Peer from "simple-peer/simplepeer.min.js";
import api from "../services/api";
import ChatBox from "../components/Chat/ChatBox";
import AudioCallUI from "../components/Call/AudioCallUI";
import VideoCallUI from "../components/Call/VideoCallUI";
import MedicalNotes from "../pages/shared/MedicalNotes";
import StatusBadge from "../components/StatusBadge";

import { connectSocket } from "../utils/socket";
``;
export default function AppointmentDetails({ user, token }) {
  const { id } = useParams();
  // const { id: appointmentId } = useParams();
  const storedToken = token || localStorage.getItem("token");

  const [appointment, setAppointment] = useState(null);
  const [callState, setCallState] = useState("IDLE");
  const [callType, setCallType] = useState(null); // "audio" | "video"
  const [remoteStream, setRemoteStream] = useState(null);

  const [localStream, setLocalStream] = useState(null);
  const [peer, setPeer] = useState(null);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [showNotes, setShowNotes] = useState(false);

  const socketRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const ringtoneRef = useRef(null);
  const pendingSignalsRef = useRef([]);

  const remoteAudioRef = useRef(null);
  const isCallerRef = useRef(false);

  // Fetch appointment
  useEffect(() => {
    api.get(`/appointments/${id}`).then((res) => {
      setAppointment(res.data);
    });
  }, [id]);

  // Socket setup
  useEffect(() => {
    if (!storedToken) return;

    const s = connectSocket(storedToken);
    socketRef.current = s;

    s.on("connect", () => {
      s.emit("join_appointment", { appointmentId: id });
    });

    // s.on("incoming_call", () => setCallState("RINGING"));
    s.on("incoming_call", ({ callType }) => {
      setCallType(callType);
      setCallState("RINGING");
    });

    // s.on("call_accepted", () => setCallState("IN_CALL"));
    s.on("call_accepted", async () => {
      if (!isCallerRef.current) return; // ❗ CRITICAL

      const stream = localStream || (await startMediaStream(callType));
      if (!stream) return;

      createPeer(true, stream);
      setCallState("IN_CALL");
    });

    s.on("call_rejected", () => {
      cleanupCall();
      setCallState("IDLE");
    });

    s.on("call_ended", () => {
      cleanupCall();
      setCallState("ENDED");

      setTimeout(() => {
        setCallState("IDLE");
      }, 3000);
    });

    s.on("webrtc_signal", ({ signal }) => {
      if (!peer) {
        pendingSignalsRef.current.push(signal);
        return;
      }
      peer.signal(signal);
    });

    return () => {
      stopRingtone();
      cleanupCall();
      s.removeAllListeners();
      s.disconnect();
    };
  }, [id, storedToken, peer]);

  // Unexpected disconnect
  useEffect(() => {
    if (!socketRef.current) return;

    socketRef.current.on("disconnect", () => {
      stopMediaStream();
      if (peer) peer.destroy();
      setCallState("ENDED");
    });

    return () => socketRef.current?.off("disconnect");
  }, [peer]);

  // Ringtone
  const playRingtone = () => {
    if (!ringtoneRef.current) return;
    ringtoneRef.current.currentTime = 0;
    ringtoneRef.current.loop = true;
    ringtoneRef.current.play().catch(() => {});
  };

  const stopRingtone = () => {
    if (!ringtoneRef.current) return;
    ringtoneRef.current.pause();
    ringtoneRef.current.currentTime = 0;
  };

  useEffect(() => {
    if (callState === "CALLING" || callState === "RINGING") playRingtone();
    else stopRingtone();
  }, [callState]);

  useEffect(() => {
    if (!remoteStream) return;

    if (callType === "video" && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }

    if (callType === "audio" && remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, callType]);

  // 🎥 MEDIA STREAM (video + audio)
  const startMediaStream = async (type) => {
    try {
      const constraints =
        type === "audio"
          ? { audio: true, video: false }
          : { audio: true, video: true };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setLocalStream(stream);
      return stream;
    } catch (err) {
      alert("Microphone / Camera access required.");
    }
  };

  const stopMediaStream = () => {
    if (!localStream) return;
    localStream.getTracks().forEach((track) => track.stop());
    setLocalStream(null);
  };

  const toggleMic = () => {
    if (!localStream) return;

    localStream.getAudioTracks().forEach((track) => {
      track.enabled = !track.enabled;
    });

    setMicOn((prev) => !prev);
  };

  const toggleCam = () => {
    if (!localStream) return;

    localStream.getVideoTracks().forEach((track) => {
      track.enabled = !track.enabled;
    });

    setCamOn((prev) => !prev);
  };

  // Peer connection
  const createPeer = (initiator, stream) => {
    const p = new Peer({
      initiator,
      trickle: false,
      stream,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

    p.on("signal", (data) => {
      socketRef.current.emit("webrtc_signal", {
        appointmentId: id,
        signal: data,
      });
    });

    p.on("stream", (stream) => {
      setRemoteStream(stream);
    });

    p.on("connect", () => {
      console.log("🟢 Peer connected");
    });

    pendingSignalsRef.current.forEach((sig) => p.signal(sig));
    pendingSignalsRef.current = [];

    setPeer(p);
  };

  const cleanupCall = () => {
    if (peer) {
      peer.destroy();
      setPeer(null);
    }

    setRemoteStream(null);
    pendingSignalsRef.current = [];
    stopMediaStream();
    setMicOn(true);
    setCamOn(true);
    isCallerRef.current = false;
  };

  // Call actions
  const handleCallStart = async (type) => {
    setCallType(type);
    isCallerRef.current = true; // ✅ THIS IS THE CALLER

    const stream = await startMediaStream(type);
    if (!stream) return;

    setLocalStream(stream); // important

    socketRef.current.emit("call_user", {
      appointmentId: id,
      callType: type,
    });

    setCallState("CALLING");
  };

  const handleAcceptCall = async () => {
    if (callState !== "RINGING") return;

    stopRingtone();

    isCallerRef.current = false; // ✅ receiver

    const stream = await startMediaStream(callType);
    if (!stream) return;

    setLocalStream(stream); // ensure state

    createPeer(false, stream);

    socketRef.current.emit("accept_call", { appointmentId: id });

    setCallState("IN_CALL");
  };

  const handleRejectCall = () => {
    stopRingtone();
    socketRef.current.emit("reject_call", { appointmentId: id });
    cleanupCall();
    setCallState("IDLE");
  };

  const handleEndCall = () => {
    stopRingtone();
    socketRef.current.emit("end_call", { appointmentId: id });
    cleanupCall();
    setCallState("ENDED");

    setTimeout(() => {
      setCallState("IDLE");
    }, 3000);
  };

  if (!appointment) return <p className="p-6">Loading...</p>;

  const doctorId =
    typeof appointment.doctorId === "object"
      ? appointment.doctorId._id
      : appointment.doctorId;

  const patientId =
    typeof appointment.patientId === "object"
      ? appointment.patientId._id
      : appointment.patientId;

  const isDoctor = user?.role === "doctor" && doctorId === user?._id;

  // const canChat =
  //   user &&
  //   storedToken &&
  //   appointment.status === "approved" &&
  //   ((user.role === "doctor" && doctorId === user._id) ||
  //     (user.role === "patient" && patientId === user._id));

  const isParticipant =
    (user.role === "doctor" && doctorId === user._id) ||
    (user.role === "patient" && patientId === user._id);

  // const canConsult =
  // user && storedToken && appointment.status === "accepted" && isParticipant;

  const canView =
    user &&
    storedToken &&
    isParticipant &&
    ["accepted", "completed"].includes(appointment.status);

  const canInteract =
    user && storedToken && isParticipant && appointment.status === "accepted";

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Appointment Details</h1>

      {/* {canConsult ? (
        <div className="mt-6 h-[500px]"> */}
      {canView ? (
        <div className="mt-6 h-[500px] overflow-y-auto">
          {/* 📋 Appointment Info */}
          <div className="mb-4 p-4 border rounded bg-gray-50">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Doctor</p>
                <p className="font-medium">
                  {appointment.doctorId?.name || "Doctor"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Patient</p>
                <p className="font-medium">
                  {appointment.patientId?.name || "Patient"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Status</p>
                {/* <p className="font-medium capitalize">{appointment.status}</p> */}
                <StatusBadge status={appointment.status} />
              </div>

              <div>
                <p className="text-gray-500">Date</p>
                <p className="font-medium">
                  {appointment.date
                    ? new Date(appointment.date).toLocaleString()
                    : "—"}
                </p>
              </div>
            </div>
          </div>

          <ChatBox
            appointmentId={appointment._id}
            token={storedToken}
            user={user}
            socket={socketRef.current}
            // socket={canInteract ? socketRef.current : null}
            readOnly={!canInteract}
          />

          {/* <AudioCallUI
            callState={callState}
            onCall={handleCallStart}
            onAccept={handleAcceptCall}
            onReject={handleRejectCall}
            onEnd={handleEndCall}
          /> */}

          {canInteract && (
            <AudioCallUI
              callState={callState}
              onCall={handleCallStart}
              onAccept={handleAcceptCall}
              onReject={handleRejectCall}
              onEnd={handleEndCall}
            />
          )}

          {!canInteract && appointment.status === "completed" && (
            <p className="text-sm text-gray-500 mt-3">
              📵 Calls are disabled. Appointment completed.
            </p>
          )}

          {/* 🎥 VIDEO CALL UI */}
          {callState === "IN_CALL" && callType === "video" && (
            <VideoCallUI
              localStream={localStream}
              remoteVideoRef={remoteVideoRef}
              micOn={micOn}
              camOn={camOn}
              onToggleMic={toggleMic}
              onToggleCam={toggleCam}
              onEnd={handleEndCall}
              roleLabel={user.role === "doctor" ? "Patient" : "Doctor"}
            />
          )}

          {/* 🎧 AUDIO CALL UI */}
          {callState === "IN_CALL" && callType === "audio" && (
            <p className="mt-3 text-green-600 text-sm">
              🎧 Audio call in progress…
            </p>
          )}

          {/* 📝 Consultation Section */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Consultation</h3>

              {/* {isDoctor && (
                <button
                  onClick={() => setShowNotes((prev) => !prev)}
                  className="text-sm bg-blue-600 text-white px-3 py-1 rounded"
                >
                  {showNotes
                    ? "Hide Consultation"
                    : "Write / Edit Consultation"}
                </button>
              )} */}

              {isDoctor && appointment.status === "accepted" && (
                <button
                  onClick={() => setShowNotes((prev) => !prev)}
                  className="text-sm bg-blue-600 text-white px-3 py-1 rounded"
                >
                  {showNotes
                    ? "Hide Consultation"
                    : "Write / Edit Consultation"}
                </button>
              )}
            </div>

            {/* {(showNotes || user?.role === "patient") && (
              <MedicalNotes appointmentId={appointment._id} user={user} />
            )} */}

            {(appointment.status === "completed" ||
              showNotes ||
              user?.role === "patient") && (
              // <MedicalNotes appointmentId={appointment._id} user={user} />
              <MedicalNotes
                appointmentId={appointment._id}
                user={user}
                appointmentStatus={appointment.status}
              />
            )}
          </div>

          <audio ref={remoteAudioRef} autoPlay playsInline />
          <audio ref={ringtoneRef} src="/sounds/ringtone.mp3" preload="auto" />

          {callState === "IN_CALL" && (
            <p className="text-xs text-green-600 mt-2">🟢 Call in progress</p>
          )}
        </div>
      ) : (
        <p className="text-red-600 font-medium">
          Consultation is not available for this appointment.
        </p>
      )}
    </div>
  );
}
