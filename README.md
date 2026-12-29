# Sujal Bhakare

**Systems engineer · Computer Science at the University at Buffalo**

I build the hardware and software between a sensor reading and a robot's next move. I co-founded [Dermis](https://sujalbhakare.com/work/dermis-tactile-modules/) and serve as project manager for [UB Lunabotics](https://sujalbhakare.com/work/ub-lunabotics-rover/), where I previously led hardware development.

## Current engineering focus

I'm exploring how to keep latency predictable when data arrives faster than a system can process it. On the rover, STM32 nodes run control loops locally so each correction can happen without a round trip over CAN. In AETHER, I use simulation to test how the FPGA pipeline handles stalls across clock domains.

## Selected engineering projects

| Project | Engineering work |
| --- | --- |
| **[AETHER](https://medium.com/@sujaldeshmukh1012/building-the-foundation-for-a-fpga-market-data-accelerator-37e4a7261a26)** | Designed a Verilog market-data decoder and routed a dual-clock AXI4-Stream subsystem in Vivado for a Kintex UltraScale+ FPGA. |
| **[NASA Lunabotics](https://sujalbhakare.com/work/ub-lunabotics-rover/)** | Integrated STM32 control nodes and custom PCBs with the team's [ROS 2 workspace](https://github.com/UB-Lunabotics/ros2_ws) for autonomous navigation and excavation. |
| **[Dermis](https://sujalbhakare.com/work/dermis-tactile-modules/)** | Building tactile tiles for robotic grippers. Firmware calibrates the magnetic sensors and translates their readings into a common data stream. |
| **[RELAY](https://github.com/sujaldeshmukh1012/Relay)** | Designed an offline protocol for exchanging signed records over Bluetooth Low Energy. The specification covers recovery after reboots and interrupted transfers. |
| **[HexaCore](https://sujalbhakare.com/work/hexacore/)** | A modular robotics platform built around a Raspberry Pi Compute Module 5 controller. |

## Engineering domains and tools

- **FPGA and digital logic** · Verilog, AXI4-Stream, Vivado, XSim
- **Embedded firmware and hardware** · C, C++, STM32, ESP32, CAN, custom PCBs
- **Robotics and autonomy** · ROS 2, Nav2, sensor fusion, real-time control
- **Systems software** · Rust, Python, Linux, Bash, Docker, GitHub Actions
- **Edge intelligence** · NVIDIA Jetson, CUDA, PyTorch, TensorFlow, TinyML

## Engineering dashboard

[GitHub contributions](https://github.com/sujaldeshmukh1012) · Public repository data · Activity in New York time

<p align="center">
  <img src="assets/metrics/overview.svg" width="368" alt="Contribution totals, active days and development counts">
  <img src="assets/metrics/isometric.svg" width="368" alt="Isometric calendar of daily contributions over the last year">
</p>
<p align="center">
  <img src="assets/metrics/languages.svg" width="368" alt="Language distribution by bytes and primary languages of recently pushed repositories">
  <img src="assets/metrics/activity.svg" width="368" alt="Recent public pushes by local hour and weekday">
</p>
<p align="center">
  <img src="assets/metrics/history.svg" width="368" alt="Daily contribution maps for the previous two calendar years">
  <img src="assets/metrics/repositories.svg" width="368" alt="Repository statistics, featured projects and contributions to other projects">
</p>

**Featured repositories** · [RELAY](https://github.com/sujaldeshmukh1012/Relay) · [Lunabotics ROS 2](https://github.com/sujaldeshmukh1012/lunabotics_ros2) · [GuardianHAT](https://github.com/sujaldeshmukh1012/GuardianHat)

## Technical publications

<!-- medium:start -->
- [Building the Foundation for a FPGA Market-Data Accelerator](https://medium.com/@sujaldeshmukh1012/building-the-foundation-for-a-fpga-market-data-accelerator-37e4a7261a26) · Medium
<!-- medium:end -->
- [SLAM Doesn’t Tell You It’s Dying](https://www.embeddededit.com/article/slam-health-monitor-embedded-systems) · The Embedded Edit

## Contact

[Email](mailto:sujaldat@buffalo.edu) · [Portfolio](https://sujalbhakare.com/) · [LinkedIn](https://www.linkedin.com/in/sujal-bhakare) · [Medium](https://medium.com/@sujaldeshmukh1012) · [Instagram](https://www.instagram.com/sujalbhakare1012/)
